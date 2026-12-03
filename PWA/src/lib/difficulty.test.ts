import { expect, test } from 'vitest';
import { SENTENCES } from '../mock/underline';
import { checkSpelling, soundsClose } from './check';
import { afterTry, bandFor, getDifficultyBand, getThemeBand, GRADES, STEADY } from './difficulty';
import { syllables } from './syllables';

test('every grade maps to a band, and "not sure" follows age', () => {
  expect(GRADES.slice(0, -1).map((g) => getDifficultyBand(g, 9))).toEqual([
    1, 1, 2, 2, 3, 4, 4, 5, 6,
  ]);
  const ages = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  expect(ages.map((a) => getDifficultyBand('unsure', a))).toEqual([1, 1, 2, 2, 3, 4, 4, 5, 6, 6]);
  expect(ages.map(getThemeBand)).toEqual([
    ...Array(4).fill('young'),
    ...Array(3).fill('middle'),
    ...Array(3).fill('older'),
  ]);
});

test('three successes move up one, two hard misses move down one, within 1 to 6', () => {
  let p = STEADY;
  for (let i = 0; i < 3; i++) p = afterTry(2, p, 'success');
  expect(bandFor(2, p)).toBe(3);
  p = afterTry(2, afterTry(2, p, 'hardMiss'), 'hardMiss');
  expect(bandFor(2, p)).toBe(2);
  expect(bandFor(1, afterTry(1, afterTry(1, STEADY, 'hardMiss'), 'hardMiss'))).toBe(1);
});

test('spelling: exact, case, punctuation, swap, omission, addition and mirrored letters', () => {
  expect(checkSpelling('  FROG! ', 'frog').result).toBe('correct');
  expect(checkSpelling('forg', 'frog')).toMatchObject({ result: 'near', errorType: 'swap' });
  expect(checkSpelling('fog', 'frog')).toMatchObject({ result: 'near', errorType: 'omission' });
  expect(checkSpelling('froog', 'frog')).toMatchObject({ result: 'near', errorType: 'addition' });
  expect(checkSpelling('ded', 'bed')).toMatchObject({ result: 'near', errorType: 'reversal' });
  expect(checkSpelling('qig', 'pig').errorType).toBe('reversal');
  expect(checkSpelling('cat', 'frog').result).toBe('miss');
  expect(checkSpelling('fog', 'frog').marks.filter((m) => !m.same)).toEqual([
    { ch: '', same: false },
  ]);
});

test('say it is lenient', () => {
  expect(soundsClose('Paru paro', 'paruparo')).toBe(true);
  expect(soundsClose('the frogs', 'frog')).toBe(true);
  expect(soundsClose('banana', 'frog')).toBe(false);
});

test('syllables split plain Filipino words', () => {
  expect(
    ['bata', 'bundok', 'saging', 'ngiti', 'bangon'].map((w) => syllables(w).join('-')),
  ).toEqual(['ba-ta', 'bun-dok', 'sa-ging', 'ngi-ti', 'ba-ngon']);
});

test('eight sentences per band and language, one marked word, no digits', () => {
  for (const language of ['en', 'fil']) {
    for (let band = 1; band <= 6; band++) {
      const set = SENTENCES.filter((s) => s.language === language && s.difficulty === band);
      expect(set.length).toBeGreaterThanOrEqual(8);
    }
  }
  for (const s of SENTENCES) {
    expect(s.target).toMatch(/^\p{L}+$/u);
    expect(s.sentence).not.toMatch(/\d/);
  }
});
