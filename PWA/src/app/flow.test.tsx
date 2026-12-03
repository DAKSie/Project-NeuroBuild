import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { HINTS } from '../mock/buddy';
import { GAMES } from '../mock/skills';
import { useStore } from '../store/useStore';
import { routes } from './router';

vi.mock('canvas-confetti', () => ({ default: Object.assign(vi.fn(), { reset: vi.fn() }) }));

const open = (path: string) =>
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);

beforeEach(() => useStore.getState().reset());
afterEach(cleanup);

test('welcome to home without typing', async () => {
  open('/welcome');
  fireEvent.click(screen.getByRole('link', { name: "Let's start" }));
  fireEvent.click(await screen.findByRole('button', { name: 'Continue' }));
  fireEvent.click(await screen.findByRole('button', { name: 'I am ready' }));
  expect(await screen.findByRole('heading', { name: /Hi, Sunny Otter/ })).toBeTruthy();
});

test('continue is disabled until the grown-up says yes', () => {
  open('/grown-up');
  fireEvent.click(screen.getByRole('switch'));
  expect(screen.getByRole('button', { name: 'Continue' })).toHaveProperty('disabled', true);
});

test('home is closed without consent', async () => {
  open('/home');
  expect(await screen.findByRole('link', { name: "Let's start" })).toBeTruthy();
});

const signIn = () => {
  useStore.getState().giveConsent();
  useStore.getState().setProfile({ avatar: 'fox', nickname: 'Sunny Otter', language: 'en' });
};

test('a miss earns effort XP and retries the same story; a hit celebrates', async () => {
  signIn();
  open('/play/reading');
  fireEvent.click(screen.getByRole('button', { name: 'Green' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Red' }));
  expect(await screen.findByRole('heading', { name: 'You did it!' })).toBeTruthy();
  expect(useStore.getState()).toMatchObject({ xp: 60, completedActivities: ['read-en-1'] });
});

test('the buddy leads from a miss on the number line, with a hint, back home', async () => {
  signIn();
  useStore.getState().submitAnswer({ activityId: 'read-en-1', skill: 'reading', correct: true });
  open('/buddy');
  const wait = { timeout: 2000 };
  expect(await screen.findByText(/play with sounds/, {}, wait)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Pick something else' }));
  expect(await screen.findByText(/number line/, {}, wait)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: "Yes, let's go" }));
  fireEvent.click(await screen.findByRole('button', { name: 'Check' }));
  expect(await screen.findByText(HINTS.number.en[0], {}, wait)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  fireEvent.change(await screen.findByRole('slider'), { target: { value: '7' } });
  fireEvent.click(screen.getByRole('button', { name: 'Check' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Next' }));
  expect(await screen.findByRole('heading', { name: /Hi, Sunny Otter/ })).toBeTruthy();
});

test('every practice game opens, and a rhyme can be won', async () => {
  signIn();
  for (const kind of Object.keys(GAMES)) {
    open(`/play/skill/${kind}`);
    expect(screen.getByRole('button', { name: 'Hear it' })).toBeTruthy();
    cleanup();
  }
  open('/play/skill/rhyme?id=rhyme-en-1');
  fireEvent.click(screen.getByRole('button', { name: 'hat' }));
  expect(await screen.findByRole('heading', { name: 'You did it!' })).toBeTruthy();
  expect(useStore.getState().skillLog[0]).toMatchObject({ tag: 'PHON', correct: true });
});

test('a letter can be traced with the keyboard', async () => {
  signIn();
  open('/play/handwriting?id=trace-l');
  for (let i = 0; i < 4; i++) fireEvent.keyDown(screen.getByRole('application'), { key: ' ' });
  fireEvent.click(screen.getByRole('button', { name: 'Done' }));
  expect(await screen.findByRole('heading', { name: 'You did it!' })).toBeTruthy();
});

test('friend code, co-play with preset phrases, and block', async () => {
  signIn();
  open('/friends');
  fireEvent.click(screen.getByRole('button', { name: 'Add friend' }));
  expect(screen.getByText('Waiting for a grown-up')).toBeTruthy();
  fireEvent.click(screen.getByRole('link', { name: 'Play together' }));
  expect(await screen.findByRole('slider')).toBeTruthy();
  expect(screen.queryByRole('textbox')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Nice try!' }));
  fireEvent.change(screen.getByRole('slider'), { target: { value: '7' } });
  fireEvent.click(screen.getByRole('button', { name: 'Check' }));
  expect(screen.getByText('You did it together!')).toBeTruthy();
  expect(screen.getByRole('slider').getAttribute('aria-label')).toContain('7');
  fireEvent.click(screen.getByRole('button', { name: 'Block' }));
  fireEvent.click(screen.getByRole('button', { name: 'Yes, block' }));
  expect(await screen.findByRole('heading', { name: 'Friends' })).toBeTruthy();
  expect(useStore.getState().friends.some((f) => f.id === 'f1')).toBe(false);
});

test('team quest and Me show shared progress and a freeze day', async () => {
  signIn();
  open('/team-quest');
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('6');
  expect(screen.getByText('Opens at 7')).toBeTruthy();
  cleanup();
  open('/me');
  expect(screen.getByRole('img', { name: 'freeze day' })).toBeTruthy();
});

test('the comfort menu changes the live CSS variables and the language', () => {
  signIn();
  open('/me');
  fireEvent.click(screen.getByRole('button', { name: 'Comfort menu' }));
  fireEvent.change(screen.getByRole('slider', { name: 'Text size' }), { target: { value: '1.2' } });
  fireEvent.click(screen.getByRole('radio', { name: 'Mint' }));
  const { style } = document.documentElement;
  expect(style.getPropertyValue('--font-scale')).toBe('1.2');
  expect(style.getPropertyValue('--tint')).toBe('#dcf5e3');
  fireEvent.click(screen.getByRole('radio', { name: 'Filipino' }));
  expect(screen.getByRole('heading', { name: 'Menu ng ginhawa' })).toBeTruthy();
});

test('reset demo is reachable from the keyboard; demo tips open', () => {
  signIn();
  open('/welcome');
  fireEvent.click(screen.getByRole('button', { name: 'Demo tips' }));
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  fireEvent.click(screen.getByRole('button', { name: /Hold to reset/ }), { detail: 0 });
  fireEvent.click(screen.getByRole('button', { name: 'Reset demo' }));
  expect(useStore.getState()).toMatchObject({ onboarded: false, consent: false });
});

test('a harder level pays +3 XP once and can be made easier', () => {
  signIn();
  const { skills } = useStore.getState();
  useStore.setState({ skills: { ...skills, reading: { ...skills.reading, level: 2 } } });
  open('/play/reading');
  expect(screen.getByText('Growing')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Make it easier' }));
  expect(screen.getByText('Starter')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Make it easier' })).toBeNull();
  const answer = { activityId: 'read-en-2', skill: 'reading', correct: true } as const;
  expect(useStore.getState().submitAnswer(answer)).toBe(18);
  expect(useStore.getState().submitAnswer(answer)).toBe(15);
});
