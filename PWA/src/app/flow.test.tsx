import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { useStore } from '../store/useStore';
import { routes } from './router';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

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

test('the text style cycles and can come back to wide', () => {
  signIn();
  open('/play/reading');
  for (let i = 0; i < 4; i++) {
    fireEvent.click(screen.getByRole('button', { name: /Try a new style/ }));
  }
  expect(useStore.getState().comfortSettings.textStyle).toBe('wide');
  expect(useStore.getState().xp).toBe(43);
});
