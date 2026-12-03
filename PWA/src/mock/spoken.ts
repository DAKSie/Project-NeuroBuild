/**
 * Every fixed line the app speaks, with the file name its recording uses.
 * The audio tools record from this list, and the voice layer looks clips up in it.
 */
import { syllables } from '../lib/syllables';
import type { Lang } from '../lib/tts';
import { READING } from './activities';
import { HINTS, IDEAS, PRACTICE, QUESTIONS } from './lines';
import { SKILL_ITEMS, spokenText } from './skills';
import { BUILD_WORDS, SENTENCES } from './underline';

export interface Clip {
  id: string;
  lang: Lang;
  text: string;
  /** Spoken one by one with pauses. */
  syllables?: string[];
  slow?: boolean;
}

const LANGS: Lang[] = ['en', 'fil'];

function collect(): Clip[] {
  const clips: Clip[] = [];
  const seen = new Set<string>();
  const add = (id: string, lang: Lang, text: string, extra: Partial<Clip> = {}) => {
    const key = clipKey(text, lang, extra.slow);
    if (!text.trim() || seen.has(key)) return;
    seen.add(key);
    clips.push({ id, lang, text, ...extra });
  };

  for (const a of READING) {
    add(a.id, a.language, `${a.story} ${a.question}`);
    add(`${a.id}-story`, a.language, a.story);
    a.hints.forEach((h, i) => add(`${a.id}-hint-${i + 1}`, a.language, h));
  }
  for (const s of SENTENCES) {
    const parts = syllables(s.target);
    add(s.id, s.language, s.sentence);
    add(`${s.id}-slow`, s.language, parts.join('. '), { syllables: parts, slow: true });
    add(`${s.id}-word`, s.language, s.target);
  }
  for (const item of SKILL_ITEMS) {
    add(item.id, item.language, spokenText(item));
    if (item.answer.length > 1) add(`${item.id}-answer`, item.language, item.answer);
    if (item.rest) add(`${item.id}-rest`, item.language, item.rest);
    if (item.kind === 'chunk') {
      add(`${item.id}-whole`, item.language, item.ttsText);
      item.row?.forEach((p, i) => add(`${item.id}-part-${i + 1}`, item.language, p.text));
    }
    if (item.kind === 'namerow' || item.kind === 'switchrow') {
      add(`${item.id}-row`, item.language, (item.row ?? []).map((o) => o.text).join(', '));
    }
    item.hintLadder.forEach((h, i) =>
      add(`hint-${item.kind}-${item.language}-${i + 1}`, item.language, h),
    );
  }
  for (const lang of LANGS) {
    for (const w of BUILD_WORDS[lang]) add(w.id, lang, w.word);
    for (const [name, line] of Object.entries({ ...IDEAS, ...PRACTICE, ...QUESTIONS })) {
      add(`line-${name.toLowerCase()}-${lang}`, lang, line[lang]);
    }
    for (const [name, hints] of Object.entries(HINTS)) {
      hints[lang].forEach((h, i) => add(`hint-${name}-${lang}-${i + 1}`, lang, h));
    }
  }
  return clips;
}

export function clipKey(text: string, lang: Lang, slow?: boolean) {
  return `${lang}|${slow ? 'slow' : ''}|${text}`;
}

export const CLIPS = collect();
