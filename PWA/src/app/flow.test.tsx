import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { useStore } from '../store/useStore';
import { routes } from './router';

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
