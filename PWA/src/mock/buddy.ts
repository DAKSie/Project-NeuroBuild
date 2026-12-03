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
import { findActivity, pickActivity, SKILLS } from './activities';
import { findItem, GAMES, pickItem, TRACKS, type Tag } from './skills';
import { pickSentence } from './underline';
import { themeOf, trackBand } from '../store/useStore';

export type BuddyState = Pick<
  Data,
  | 'answerAttempts'
  | 'completedActivities'
  | 'language'
  | 'skillLog'
  | 'tracks'
  | 'ageYears'
  | 'grade'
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

const IDEAS: Record<'detective' | 'story', Record<Lang, string>> = {
  detective: {
    en: 'Shall we solve a word mystery?',
    fil: 'Lutasin natin ang misteryo ng salita?',
  },
  story: {
    en: 'I have a tiny story. Shall we read it together?',
    fil: 'May munting kuwento ako. Basahin natin?',
  },
};

const PRACTICE: Record<Tag, Record<Lang, string>> = {
  PHON: { en: "Let's play with sounds today!", fil: 'Maglaro tayo ng mga tunog!' },
  ORTHO: { en: "Let's collect some words today!", fil: 'Mangolekta tayo ng mga salita!' },
  RAN: { en: "Let's do a naming warm-up!", fil: 'Magpainit tayo sa pagpapangalan!' },
  DUAL: { en: "Let's mix sounds and a warm-up!", fil: 'Paghaluin natin ang tunog at pampainit!' },
};

/** Underline Detective and shared-word hints never spell the word. */
export const HINTS: Record<'detective' | 'build', Record<Lang, string[]>> = {
  detective: {
    en: ['Listen to the whole sentence again.', 'Say the word slowly. How many beats do you hear?'],
    fil: ['Pakinggan ulit ang buong pangungusap.', 'Bigkasin nang dahan-dahan. Ilang pantig ito?'],
  },
  build: {
    en: [
      'Say the word slowly. Which sound comes next?',
      'Look at the picture and say its name again.',
    ],
    fil: [
      'Bigkasin nang dahan-dahan. Anong tunog ang kasunod?',
      'Tingnan ang larawan at sabihin ulit ang ngalan.',
    ],
  },
};

export function hintFor(activityId: string, attemptCount: number, language: Lang): string {
  const item = findItem(activityId);
  if (item) {
    return item.hintLadder[Math.min(Math.max(attemptCount, 1), item.hintLadder.length) - 1];
  }
  const hints = activityId.startsWith('under-')
    ? HINTS.detective[language]
    : activityId.startsWith('word-')
      ? HINTS.build[language]
      : findActivity(activityId)?.hints;
  if (!hints) return IDEAS.story[language];
  return hints[Math.min(Math.max(attemptCount, 1), hints.length) - 1];
}

/** A fixed 600 to 900 ms pause per key, so the demo behaves the same every time. */
export const thinkingMs = (key: string) =>
  600 + ([...key].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 301);

const think = <T>(key: string, value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), thinkingMs(key)));

export const mockBuddy: BuddyClient = {
  suggestNext(state, skip = 0) {
    const { answerAttempts, completedActivities, language, skillLog } = state;
    // The practice router comes first; "Pick something else" walks the other two.
    const turn = skip % 3;
    if (turn === 0) {
      const kind = nextGame(skillLog);
      const { tag, en, fil } = GAMES[kind];
      const { id } = pickItem(kind, language, completedActivities, trackBand(state, tag));
      return think(id, {
        activityId: id,
        path: `/play/skill/${kind}?id=${id}`,
        icon: TRACKS[tag].art,
        title: language === 'fil' ? fil : en,
        message: PRACTICE[tag][language],
      });
    }
    if (turn === 1) {
      const { id } = pickSentence(
        language,
        trackBand(state, 'ORTHO'),
        themeOf(state),
        completedActivities,
      );
      return think(id, {
        activityId: id,
        path: `/play/underline?id=${id}`,
        icon: 'artDetective',
        title: language === 'fil' ? 'Detektib ng Guhit' : 'Underline Detective',
        message: IDEAS.detective[language],
      });
    }
    const last = answerAttempts.at(-1)?.activityId;
    const { id } = pickActivity(language, completedActivities, last);
    return think(id, {
      activityId: id,
      path: `${SKILLS.reading.path}?id=${id}`,
      icon: 'artStory',
      title: SKILLS.reading[language],
      message: IDEAS.story[language],
    });
  },
  getHint(activityId, attemptCount, language) {
    return think(activityId, hintFor(activityId, attemptCount, language));
  },
};

export const buddy: BuddyClient = mockBuddy;
