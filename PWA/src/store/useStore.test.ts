import { beforeEach, expect, test } from 'vitest';
import { useStore } from './useStore';

beforeEach(() => useStore.getState().reset());

test('correct answers give 15 XP and quest progress, tries give 5 XP', () => {
  const { submitAnswer } = useStore.getState();
  expect(submitAnswer({ activityId: 'read-en-1', skill: 'reading', correct: false })).toBe(5);
  expect(useStore.getState()).toMatchObject({ xp: 45, questProgress: 6, streak: 4 });
  expect(submitAnswer({ activityId: 'read-en-1', skill: 'reading', correct: true })).toBe(15);
  expect(useStore.getState()).toMatchObject({ xp: 60, questProgress: 7, streak: 4 });
});

test('quest progress never passes 10', () => {
  for (let i = 0; i < 8; i++) {
    useStore.getState().submitAnswer({ activityId: `x${i}`, skill: 'reading', correct: true });
  }
  expect(useStore.getState().questProgress).toBe(10);
});

test('three good answers raise the skill level; first play of it adds 3 XP', () => {
  const play = (activityId: string) =>
    useStore.getState().submitAnswer({ activityId, skill: 'reading', correct: true });
  ['read-en-1', 'read-en-2', 'read-en-3'].forEach(play);
  expect(useStore.getState().skills.reading.level).toBe(2);
  expect(play('read-en-4')).toBe(18);
  expect(play('read-en-1')).toBe(15);
});

test('only the demo friend code works, and the friend waits for a grown-up', () => {
  expect(useStore.getState().addFriend('nope')).toBe(false);
  expect(useStore.getState().addFriend(' star-42 ')).toBe(true);
  useStore.getState().addFriend('STAR-42');
  expect(useStore.getState().friends.filter((f) => f.waiting)).toHaveLength(1);
});
