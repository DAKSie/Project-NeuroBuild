import { expect, test } from 'vitest';
import { findVoice, speak } from './tts';

const voice = (lang: string, localService = true) =>
  ({ lang, localService }) as SpeechSynthesisVoice;

test('picks a voice of the right language, preferring on-device ones', () => {
  expect(findVoice([voice('en-US', false), voice('en-GB')], 'en')?.lang).toBe('en-GB');
  expect(findVoice([voice('fi-FI'), voice('fil_PH')], 'fil')?.lang).toBe('fil_PH');
  expect(findVoice([voice('fil-PH')], 'fil')?.lang).toBe('fil-PH');
  expect(findVoice([voice('tl-PH')], 'fil')?.lang).toBe('tl-PH');
  expect(findVoice([voice('TL_ph')], 'fil')?.lang).toBe('TL_ph');
  expect(findVoice([voice('en-US')], 'fil')).toBeUndefined();
  expect(findVoice([], 'fil')).toBeUndefined();
});

test('reports failure when speech is unavailable', () => {
  expect(speak('hi', 'en')).toBe(false);
});
