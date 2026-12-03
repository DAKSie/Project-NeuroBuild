import { expect, test } from 'vitest';
import { findVoice, speak } from './tts';

const voice = (lang: string, localService = true) =>
  ({ lang, localService }) as SpeechSynthesisVoice;

test('picks a voice of the right language, preferring on-device ones', () => {
  expect(findVoice([voice('en-US', false), voice('en-GB')], 'en')?.lang).toBe('en-GB');
  expect(findVoice([voice('fi-FI'), voice('fil_PH')], 'fil')?.lang).toBe('fil_PH');
  expect(findVoice([voice('en-US')], 'fil')).toBeUndefined();
});

test('reports failure when speech is unavailable', () => {
  expect(speak('hi', 'en')).toBe(false);
});
