import { expect, test } from 'vitest';
import { READING } from '../mock/activities';
import { checkReading } from './check';

test('only the stored answer is correct', () => {
  for (const activity of READING) {
    expect([0, 1, 2].filter((i) => checkReading(activity, i))).toEqual([activity.answer]);
  }
});
