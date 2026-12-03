import { expect, test, vi } from 'vitest';
import { STEADY } from '../lib/difficulty';
import { READING } from './activities';
import { hintFor, mockBuddy, thinkingMs } from './buddy';
import { BUILD_WORDS, SENTENCES } from './underline';

const has = (text: string, word: string) =>
  new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, 'iu').test(text);

test('no hint contains the correct answer', () => {
  for (let attempt = 1; attempt <= 5; attempt++) {
    for (const a of READING) {
      expect(has(hintFor(a.id, attempt, a.language), a.options[a.answer])).toBe(false);
    }
    for (const s of SENTENCES) {
      expect(has(hintFor(s.id, attempt, s.language), s.target)).toBe(false);
    }
    for (const lang of ['en', 'fil'] as const) {
      for (const w of BUILD_WORDS[lang])
        expect(has(hintFor(w.id, attempt, lang), w.word)).toBe(false);
    }
  }
});

test('the second miss gets a different, deterministic hint', () => {
  expect(hintFor('under-en-1-1', 1, 'en')).not.toBe(hintFor('under-en-1-1', 2, 'en'));
  expect(hintFor('under-en-1-1', 2, 'en')).toBe(hintFor('under-en-1-1', 2, 'en'));
});

test('it thinks for 600 to 900 ms and suggests sounds first', async () => {
  expect(thinkingMs('rhyme-en-1')).toBeGreaterThanOrEqual(600);
  expect(thinkingMs('rhyme-en-1')).toBeLessThanOrEqual(900);
  vi.useFakeTimers();
  const idea = mockBuddy.suggestNext({
    language: 'en',
    completedActivities: [],
    skillLog: [],
    answerAttempts: [],
    tracks: { PHON: STEADY, ORTHO: STEADY, RAN: STEADY, DUAL: STEADY },
    ageYears: 7,
    grade: 'g2',
  });
  await vi.advanceTimersByTimeAsync(900);
  expect((await idea).path).toContain('/play/skill/rhyme');
  vi.useRealTimers();
});
