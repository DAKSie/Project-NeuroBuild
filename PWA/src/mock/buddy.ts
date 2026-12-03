/**
 * The mock study buddy. A real API client only has to implement `BuddyClient`.
 * In production the model proposes (a topic, a hint) and deterministic code verifies it:
 * schema check, allowed activity id, and a hint that does not contain the answer.
 * The buddy never grades. No network calls here.
 */
import type { Lang } from '../lib/tts';
import type { Data } from '../store/useStore';
import type { IconName } from '../lib/icons';
import { nextGame } from '../lib/skillRouter';
import { findActivity, pickActivity, SKILLS, type Skill } from './activities';
import { findItem, GAMES, pickItem, TRACKS, type Tag } from './skills';

export type BuddyState = Pick<
  Data,
  'answerAttempts' | 'completedActivities' | 'language' | 'skillLog'
>;

export interface Suggestion {
  activityId: string;
  path: string;
  icon: IconName;
  title: string;
  message: string;
}

export interface BuddyClient {
  /** `skip` asks for the next idea in line ("Pick something else"). */
  suggestNext(state: BuddyState, skip?: number): Promise<Suggestion>;
  getHint(activityId: string, attemptCount: number, language: Lang): Promise<string>;
}

const RECENT = 10;
const UNTRIED = 0.5;

/** Weakest recent skill first. Ties keep the reading, number, handwriting order. */
export function rankSkills(attempts: BuddyState['answerAttempts']): Skill[] {
  const recent = attempts.slice(-RECENT);
  const score = (skill: Skill) => {
    const mine = recent.filter((a) => a.skill === skill);
    return mine.length ? mine.filter((a) => a.correct).length / mine.length : UNTRIED;
  };
  return (Object.keys(SKILLS) as Skill[]).sort((a, b) => score(a) - score(b));
}

const IDEAS: Record<Skill, Record<Lang, string>> = {
  reading: {
    en: 'I have a tiny story. Shall we read it together?',
    fil: 'May munting kuwento ako. Basahin natin?',
  },
  number: {
    en: 'Shall we hop along the number line next?',
    fil: 'Lumundag naman tayo sa linya ng numero?',
  },
  handwriting: {
    en: 'Shall we draw a letter with your finger?',
    fil: 'Gumuhit tayo ng letra gamit ang daliri?',
  },
};

const PRACTICE: Record<Tag, Record<Lang, string>> = {
  PHON: { en: "Let's play with sounds today!", fil: 'Maglaro tayo ng mga tunog!' },
  ORTHO: { en: "Let's collect some words today!", fil: 'Mangolekta tayo ng mga salita!' },
  RAN: { en: "Let's do a naming warm-up!", fil: 'Magpainit tayo sa pagpapangalan!' },
  DUAL: { en: "Let's mix sounds and a warm-up!", fil: 'Paghaluin natin ang tunog at pampainit!' },
};

/** Number and trace hints never name a number or a spot on the line. Reading hints live on each activity. */
export const HINTS: Record<'number' | 'handwriting', Record<Lang, string[]>> = {
  number: {
    en: [
      'Where does the line begin? What happens to the numbers as you move right?',
      'Can you touch the start and count each little step out loud?',
      'Which labelled number is closest to yours? How many steps away is it?',
      'Is the number you are looking for bigger or smaller than where you stopped?',
    ],
    fil: [
      'Saan nagsisimula ang linya? Ano ang nangyayari sa numero habang pakanan ka?',
      'Puwede mo bang hawakan ang simula at bilangin nang malakas ang bawat hakbang?',
      'Aling nakasulat na numero ang pinakamalapit? Ilang hakbang ang layo nito?',
      'Mas malaki ba o mas maliit ang hinahanap mo kaysa sa hinintuan mo?',
    ],
  },
  handwriting: {
    en: [
      'Where could you start so the line feels easy to follow?',
      'Can you follow the dotted path slowly, one line at a time?',
      'Which part of the path has no ink on it yet?',
    ],
    fil: [
      'Saan ka puwedeng magsimula para madaling sundan ang linya?',
      'Masusundan mo ba nang dahan-dahan ang tuldok-tuldok na daan, isa-isang guhit?',
      'Aling bahagi ng daan ang wala pang tinta?',
    ],
  },
};

export function hintFor(activityId: string, attemptCount: number, language: Lang): string {
  const item = findItem(activityId);
  if (item) {
    return item.hintLadder[Math.min(Math.max(attemptCount, 1), item.hintLadder.length) - 1];
  }
  const activity = findActivity(activityId);
  if (!activity) return IDEAS.reading[language];
  const hints = activity.skill === 'reading' ? activity.hints : HINTS[activity.skill][language];
  return hints[Math.min(Math.max(attemptCount, 1), hints.length) - 1];
}

/** A fixed 600 to 900 ms pause per key, so the demo behaves the same every time. */
export const thinkingMs = (key: string) =>
  600 + ([...key].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 301);

const think = <T>(key: string, value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), thinkingMs(key)));

export const mockBuddy: BuddyClient = {
  suggestNext({ answerAttempts, completedActivities, language, skillLog }, skip = 0) {
    // First idea: the practice router. "Pick something else" walks the other skills.
    const ranked = rankSkills(answerAttempts);
    const turn = skip % (ranked.length + 1);
    if (turn === 0) {
      const kind = nextGame(skillLog);
      const { tag, en, fil } = GAMES[kind];
      const { id } = pickItem(kind, language, completedActivities);
      return think(id, {
        activityId: id,
        path: `/play/skill/${kind}?id=${id}`,
        icon: TRACKS[tag].icon,
        title: language === 'fil' ? fil : en,
        message: PRACTICE[tag][language],
      });
    }
    const skill = ranked[turn - 1];
    const last = answerAttempts.at(-1)?.activityId;
    const activityId = pickActivity(skill, language, completedActivities, last).id;
    return think(activityId, {
      activityId,
      path: `${SKILLS[skill].path}?id=${activityId}`,
      icon: SKILLS[skill].icon,
      title: SKILLS[skill][language],
      message: IDEAS[skill][language],
    });
  },
  getHint(activityId, attemptCount, language) {
    return think(activityId, hintFor(activityId, attemptCount, language));
  },
};

export const buddy: BuddyClient = mockBuddy;
