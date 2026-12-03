import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { RouterProvider } from 'react-router-dom';
import { expect, test } from 'vitest';
import { router } from './router';

test('app shell shows the GabAi name', () => {
  render(createElement(RouterProvider, { router }));
  expect(screen.getByRole('heading', { name: 'GabAi' })).toBeTruthy();
});
