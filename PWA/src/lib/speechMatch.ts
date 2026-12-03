/** Lenient, deterministic matching of what the recognizer heard. */
import type { Lang } from './tts';
import { editDistance } from './check';

export interface SpeechMatch {
  matched: boolean;
  /** 0 to 1. */
  score: number;
  heard: string;
}

const WORD_PASS = 0.6;
const SENTENCE_PASS = 0.7;
/** Not a match, but close enough to say "almost". */
export const NEAR = 0.4;

export const normalizeSpeech = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** In Filipino "ng" is one sound, and recognizers often write it as "nang". */
const tune = (text: string, lang: Lang) =>
  lang === 'fil' ? text.replace(/\bnang\b/g, 'ng').replaceAll('ng', 'ŋ') : text;

function similarity(a: string, b: string) {
  const longest = Math.max([...a].length, [...b].length);
  return longest ? 1 - editDistance(a, b) / longest : 0;
}

export function matchSpeech(
  alternatives: string[],
  target: string,
  { lang, accepted = [] }: { lang: Lang; accepted?: string[] },
): SpeechMatch {
  const clean = (s: string) => tune(normalizeSpeech(s), lang);
  const goal = clean(target);
  const words = goal.split(' ');
  const pass = words.length > 1 ? SENTENCE_PASS : WORD_PASS;
  const also = accepted.map(clean);
  let best: SpeechMatch = { matched: false, score: 0, heard: '' };
  for (const raw of alternatives) {
    const heard = clean(raw);
    if (!heard || !goal) continue;
    const said = heard.split(' ');
    const score =
      heard === goal || also.includes(heard)
        ? 1
        : words.length > 1
          ? words.filter((w) => said.some((s) => similarity(s, w) >= SENTENCE_PASS)).length /
            words.length
          : Math.max(...[...said, said.join('')].map((s) => similarity(s, goal)));
    if (!best.heard || score > best.score) best = { matched: score >= pass, score, heard: raw };
  }
  return best;
}
