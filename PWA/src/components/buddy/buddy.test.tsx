import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { useBuddyMood } from '../../hooks/useBuddyMood';
import { speak } from '../../lib/tts';
import { Buddy } from './Buddy';
import { MOODS } from './renderers/types';

// The file runtimes need a real browser; the files themselves are what goes missing here.
vi.mock('@rive-app/react-canvas', () => ({
  RuntimeLoader: { setWasmUrl: vi.fn(), setWasmFallbackUrl: vi.fn() },
  useRive: vi.fn(),
  useStateMachineInput: vi.fn(),
}));
vi.mock('@lottiefiles/dotlottie-react', () => ({
  DotLottieReact: () => null,
  setWasmUrl: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('the buddy renders every mood', () => {
  for (const mood of MOODS) {
    const { container } = render(<Buddy mood={mood} />);
    expect(container.querySelector(`svg[data-mood="${mood}"]`)).toBeTruthy();
    cleanup();
  }
});

test('a missing Rive or Lottie file falls back to the SVG buddy', async () => {
  vi.stubGlobal('fetch', () => Promise.resolve(new Response('', { status: 404 })));
  for (const renderer of ['rive', 'lottie'] as const) {
    const { container } = render(<Buddy mood="idle" renderer={renderer} />);
    await waitFor(() => expect(container.querySelector('svg[data-mood]')).toBeTruthy(), {
      timeout: 5000,
    });
    cleanup();
  }
});

test('a held mood returns to idle', () => {
  vi.useFakeTimers();
  useBuddyMood.getState().setMood('cheering', { holdMs: 2000 });
  vi.advanceTimersByTime(1999);
  expect(useBuddyMood.getState().mood).toBe('cheering');
  vi.advanceTimersByTime(1);
  expect(useBuddyMood.getState().mood).toBe('idle');
});

test('without a voice the buddy still mouths the line for a while', () => {
  vi.useFakeTimers();
  expect(speak('Hello there', 'en')).toBe(false);
  expect(useBuddyMood.getState().mood).toBe('talking');
  vi.advanceTimersByTime(8000);
  expect(useBuddyMood.getState().mood).toBe('idle');
});
