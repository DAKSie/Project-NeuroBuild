import { expect, test } from 'vitest';
import { nextBit } from '../components/TraceCanvas';
import { NUMBERS, TRACES, type Point } from '../mock/activities';
import { checkNumber, scoreTrace } from './check';

test('only the target spot is right on the number line', () => {
  expect(checkNumber(NUMBERS[0], 7)).toBe(true);
  expect(checkNumber(NUMBERS[0], 6)).toBe(false);
});

test('a slightly wobbly trace passes; nothing, half or a scribble does not', () => {
  for (const letter of TRACES) {
    const wobbly = letter.strokes.map((s) => s.map(([x, y]): Point => [x + 3, y - 3]));
    expect(scoreTrace(letter, wobbly).pass).toBe(true);
    expect(scoreTrace(letter, []).pass).toBe(false);
  }
  const [l] = TRACES;
  expect(scoreTrace(l, [l.strokes[0].slice(0, 2).map(([x]): Point => [x, 20])]).pass).toBe(false);
  const scribble = Array.from({ length: 21 }, (_, i): Point => [i % 2 ? 95 : 5, 5 + i * 4.5]);
  expect(scoreTrace(l, [scribble]).pass).toBe(false);
});

test('keyboard tracing alone completes every letter', () => {
  for (const letter of TRACES) {
    const drawn: Point[][] = [];
    for (let step = 0; nextBit(letter.strokes, step); step++) {
      drawn.push(nextBit(letter.strokes, step) as Point[]);
    }
    expect(scoreTrace(letter, drawn)).toMatchObject({ coverage: 1, pass: true });
  }
});
