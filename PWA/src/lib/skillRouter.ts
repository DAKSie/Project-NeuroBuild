/** Which practice game comes next. Pure, deterministic code: no AI decides this. */
import { GAMES, type Kind, type Tag } from '../mock/skills';

export interface SkillLog {
  tag: Tag;
  kind: Kind | 'underline';
  activityId: string;
  correct: boolean;
  responseTimeMs: number;
  hintsUsed: number;
  level: 1 | 2 | 3;
  /** Local day, for a grown-up's weekly view. */
  day: string;
}

export interface Mastery {
  /** Beta distribution counts for accuracy, starting generous. */
  hits: number;
  misses: number;
  /** Rolling response time in milliseconds. */
  ms: number;
  seen: number;
}

export const FRESH: Mastery = { hits: 3, misses: 1, ms: 0, seen: 0 };

const FORGET = 0.9;
const WEAK = 0.65;
/** Slower than this on average counts a little against the estimate. */
const SLOW_MS: Record<Tag, number> = { PHON: 20000, ORTHO: 15000, RAN: 30000, DUAL: 60000 };
const SLOW_COST = 0.15;

export function update(m: Mastery, correct: boolean, ms: number): Mastery {
  return {
    hits: 3 + (m.hits - 3) * FORGET + (correct ? 1 : 0),
    misses: 1 + (m.misses - 1) * FORGET + (correct ? 0 : 1),
    ms: m.seen ? m.ms * 0.7 + ms * 0.3 : ms,
    seen: m.seen + 1,
  };
}

export const estimate = (tag: Tag, m: Mastery) =>
  m.hits / (m.hits + m.misses) - (m.ms > SLOW_MS[tag] ? SLOW_COST : 0);

/** At least two tries before anything counts as needing more practice. */
export const needsPractice = (tag: Tag, m: Mastery) => m.seen >= 2 && estimate(tag, m) < WEAK;

export function masteryFrom(log: SkillLog[]): Record<Tag, Mastery> {
  const all: Record<Tag, Mastery> = { PHON: FRESH, ORTHO: FRESH, RAN: FRESH, DUAL: FRESH };
  for (const a of log) all[a.tag] = update(all[a.tag], a.correct, a.responseTimeMs);
  return all;
}

export const isSpeed = (kind: SkillLog['kind']) =>
  kind !== 'underline' && (GAMES[kind].tag === 'RAN' || GAMES[kind].tag === 'DUAL');

/** The tracks to draw from, in the order they take turns. */
export function plan(mastery: Record<Tag, Mastery>): Tag[] {
  const phon = needsPractice('PHON', mastery.PHON);
  const ran = needsPractice('RAN', mastery.RAN);
  if (phon && ran) return ['DUAL', 'PHON', 'DUAL', 'RAN'];
  if (phon) return ['PHON'];
  if (ran) return ['RAN', 'ORTHO'];
  if (needsPractice('ORTHO', mastery.ORTHO)) return ['ORTHO'];
  return ['PHON', 'RAN', 'ORTHO'];
}

const gamesIn = (tag: Tag) => (Object.keys(GAMES) as Kind[]).filter((k) => GAMES[k].tag === tag);

export function nextGame(log: SkillLog[]): Kind {
  const turns = plan(masteryFrom(log));
  const history = log.map((a) => a.kind);
  const last = history.at(-1);
  const tired = history.length >= 2 && history.slice(-2).every(isSpeed);
  // Continue after the last track played, then take the next turn that is allowed.
  const from = last ? turns.indexOf(log[log.length - 1].tag) + 1 : 0;
  const order = turns.map((_, i) => turns[(from + i) % turns.length]);
  // If every planned track is speed work and two just happened, sound work is the breather.
  for (const tag of [...order, 'PHON' as const]) {
    const games = gamesIn(tag).filter((k) => k !== last && !(tired && isSpeed(k)));
    if (games.length) {
      const played = (k: Kind) => history.filter((h) => h === k).length;
      return games.reduce((best, k) => (played(k) < played(best) ? k : best));
    }
  }
  return 'rhyme';
}
