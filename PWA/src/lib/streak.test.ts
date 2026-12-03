import { expect, test } from 'vitest';
import { recordPlay, weekStart, type StreakState } from './streak';

// 2026-11-30 is a Monday.
const base: StreakState = {
  streak: 3,
  lastPlayedDate: '2026-12-01',
  freezeDaysLeft: 1,
  playedDates: [],
  frozenDates: [],
};

test('counts once per day and grows on the next day', () => {
  expect(recordPlay(base, '2026-12-01')).toBe(base);
  expect(recordPlay(base, '2026-12-02').streak).toBe(4);
});

test('one missed day uses the freeze', () => {
  const next = recordPlay(base, '2026-12-03');
  expect(next).toMatchObject({ streak: 4, freezeDaysLeft: 0, frozenDates: ['2026-12-02'] });
});

test('without a freeze, or after two missed days, the streak restarts', () => {
  expect(recordPlay({ ...base, freezeDaysLeft: 0 }, '2026-12-03').streak).toBe(1);
  expect(recordPlay(base, '2026-12-04').streak).toBe(1);
});

test('the freeze refills in a new week', () => {
  const sunday = { ...base, lastPlayedDate: '2026-12-06', freezeDaysLeft: 0 };
  expect(recordPlay(sunday, '2026-12-08').streak).toBe(4);
  expect(weekStart('2026-12-06')).toBe('2026-11-30');
});

test('first ever play starts at 1', () => {
  expect(recordPlay({ ...base, streak: 0, lastPlayedDate: null }, '2026-12-03').streak).toBe(1);
});
