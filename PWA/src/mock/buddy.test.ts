import { expect, test, vi } from 'vitest';
import { ACTIVITIES, NUMBERS } from './activities';
import { HINTS, hintFor, mockBuddy, rankSkills, thinkingMs } from './buddy';

const NUMBER_WORDS: Record<number, string[]> = {
  2: ['two', 'dalawa'],
  3: ['three', 'tatlo'],
  5: ['five', 'lima'],
  7: ['seven', 'pito'],
  9: ['nine', 'siyam'],
};
const has = (text: string, word: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${word}(?![\\p{L}\\p{N}])`, 'iu').test(text);

test('no hint contains the correct answer', () => {
  for (const a of ACTIVITIES) {
    for (const lang of ['en', 'fil'] as const) {
      for (let attempt = 1; attempt <= 5; attempt++) {
        const hint = hintFor(a.id, attempt, lang);
        if (a.skill === 'reading') expect(has(hint, a.options[a.answer])).toBe(false);
        if (a.skill === 'handwriting') expect(has(hint, a.letter)).toBe(false);
      }
    }
  }
  const all = [...HINTS.number.en, ...HINTS.number.fil];
  for (const hint of all) {
    expect(hint).not.toMatch(/\d/);
    for (const { target } of NUMBERS) {
      for (const word of NUMBER_WORDS[target]) expect(has(hint, word)).toBe(false);
    }
  }
});

test('the second miss gets a different, deterministic hint', () => {
  expect(hintFor('num-1', 1, 'en')).not.toBe(hintFor('num-1', 2, 'en'));
  expect(hintFor('num-1', 2, 'en')).toBe(hintFor('num-1', 2, 'en'));
});

test('the weakest recent skill comes first; number sense follows a first correct read', () => {
  expect(rankSkills([])[0]).toBe('reading');
  expect(rankSkills([{ activityId: 'read-en-1', skill: 'reading', correct: true }])[0]).toBe(
    'number',
  );
  expect(rankSkills([{ activityId: 'trace-l', skill: 'handwriting', correct: false }])[0]).toBe(
    'handwriting',
  );
});

test('it thinks for 600 to 900 ms and never repeats the last activity', async () => {
  for (const a of ACTIVITIES) {
    expect(thinkingMs(a.id)).toBeGreaterThanOrEqual(600);
    expect(thinkingMs(a.id)).toBeLessThanOrEqual(900);
  }
  vi.useFakeTimers();
  const idea = mockBuddy.suggestNext({
    language: 'en',
    completedActivities: [],
    skillLog: [],
    answerAttempts: [{ activityId: 'read-en-1', skill: 'reading', correct: false }],
  });
  await vi.advanceTimersByTimeAsync(900);
  expect(await idea).toMatchObject({ activityId: 'rhyme-en-1' });
  vi.useRealTimers();
});
