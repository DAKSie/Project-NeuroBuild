import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { MicButton } from '../components/MicButton';
import { SKILL_ITEMS, spokenText } from '../mock/skills';
import { CLIPS } from '../mock/spoken';
import { useStore } from '../store/useStore';
import {
  afterQuiet,
  cannotListen,
  explain,
  listen,
  type Heard,
  type Recognizer,
  type RecognizerClass,
} from './listen';
import { matchSpeech } from './speechMatch';
import { simulateSpeech, stopSpeaking } from './tts';
import { recordingsFor } from './voice';

let made: Fake[] = [];
let order: string[] = [];

class Fake {
  static refuses: string[] = [];
  lang = '';
  interimResults = false;
  maxAlternatives = 1;
  continuous = true;
  onstart: Recognizer['onstart'] = null;
  onaudiostart = null;
  onsoundstart = null;
  onspeechstart: Recognizer['onspeechstart'] = null;
  onspeechend: Recognizer['onspeechend'] = null;
  onsoundend = null;
  onaudioend = null;
  onresult: Recognizer['onresult'] = null;
  onerror: Recognizer['onerror'] = null;
  onend: Recognizer['onend'] = null;
  constructor() {
    made.push(this);
  }
  start() {
    order.push(`start ${this.lang}`);
    if (Fake.refuses.includes(this.lang)) throw new Error('refused');
  }
  stop() {}
  abort() {}
  result(transcript: string, isFinal = true) {
    this.onresult?.({
      results: [Object.assign([{ transcript, confidence: 0.9 }], { isFinal })],
    });
  }
}
const Recognition = Fake as unknown as RecognizerClass;

const run = (lang = 'fil-PH') => {
  const seen: Heard[] = [];
  listen(Recognition, lang, {
    onChange: (h) => seen.push(h),
    silence: () => order.push('silence'),
  });
  return { seen, last: () => seen[seen.length - 1], states: () => seen.map((h) => h.state) };
};

beforeEach(() => {
  made = [];
  order = [];
  Fake.refuses = [];
  vi.useFakeTimers();
  useStore.getState().reset();
});
afterEach(() => {
  cleanup();
  stopSpeaking();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('states run from starting to done, with five alternatives and interim results', () => {
  const s = run();
  expect(order).toEqual(['silence', 'start fil-PH']); // audio stops before the mic opens
  expect(made[0]).toMatchObject({ interimResults: true, maxAlternatives: 5, continuous: false });
  made[0].onstart?.();
  made[0].onspeechstart?.();
  made[0].result('pu', false);
  expect(s.last()).toMatchObject({ state: 'hearing', interim: 'pu' });
  made[0].result('puno');
  made[0].onend?.();
  expect(s.states()).toEqual(['starting', 'listening', 'hearing', 'hearing', 'processing', 'done']);
});

test('Filipino falls back to tl-PH once, whether refused or thrown', () => {
  const s = run();
  made[0].onerror?.({ error: 'language-not-supported' });
  expect(s.last()).toMatchObject({ state: 'starting', lang: 'tl-PH' });
  made[1].onerror?.({ error: 'language-not-supported' });
  expect(s.last()).toMatchObject({ state: 'error', errorCode: 'language-not-supported' });
  expect(made).toHaveLength(2);

  Fake.refuses = ['en-PH'];
  const english = run('en-PH');
  expect(english.last()).toMatchObject({ state: 'starting', lang: 'en-US' });
});

test('silence ends the attempt: it never stays listening', () => {
  const s = run('en-US');
  made[0].onstart?.();
  vi.advanceTimersByTime(7000);
  expect(s.last().state).toBe('processing');
  vi.advanceTimersByTime(3000);
  expect(s.last()).toMatchObject({ state: 'error', errorCode: 'no-speech' });
});

test('every error code has a kind message and a developer message', () => {
  for (const code of [
    'not-allowed',
    'service-not-allowed',
    'no-speech',
    'audio-capture',
    'network',
    'language-not-supported',
    'aborted',
    'bad-grammar',
  ]) {
    expect(explain(code).dev).not.toContain('Unknown');
    expect(explain(code).kid).toHaveLength(2);
  }
  expect(cannotListen('not-allowed')).toBe(true);
  expect(cannotListen('no-speech')).toBe(false);
});

test('the mic waits for the voice to finish, plus a moment', () => {
  const go = vi.fn();
  simulateSpeech('hello');
  afterQuiet(go);
  vi.advanceTimersByTime(999);
  expect(go).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1 + 399);
  expect(go).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(go).toHaveBeenCalledOnce();
});

test('matching: exact, any alternative, near, Filipino ng and nang, sentences, empty', () => {
  const en = { lang: 'en' as const };
  const fil = { lang: 'fil' as const };
  expect(matchSpeech(['Frog!'], 'frog', en)).toMatchObject({ matched: true, score: 1 });
  expect(matchSpeech(['dog', 'frog'], 'frog', en).heard).toBe('frog');
  expect(matchSpeech(['the frog'], 'frog', en).matched).toBe(true);
  const near = matchSpeech(['fin'], 'frog', en);
  expect(near.matched).toBe(false);
  expect(matchSpeech(['banana'], 'frog', en).matched).toBe(false);
  expect(matchSpeech(['kumain nang gulay'], 'kumain ng gulay', fil).score).toBe(1);
  expect(matchSpeech(['jip'], 'dyip', { ...fil, accepted: ['jip'] }).score).toBe(1);
  expect(matchSpeech(['the frog can'], 'The frog can jump.', en).matched).toBe(true);
  expect(matchSpeech(['the'], 'The frog can jump.', en).matched).toBe(false);
  expect(matchSpeech([], 'frog', en)).toEqual({ matched: false, score: 0, heard: '' });
});

test('a human recording wins over a generated clip', () => {
  const files = ['en/under-en-1-1.wav', 'override/en/under-en-1-1.mp3'];
  expect(recordingsFor('My cat can nap.', 'en', false, files)).toEqual([
    'override/en/under-en-1-1.mp3',
    'en/under-en-1-1.wav',
  ]);
});

/** Opens "Say it" and waits out the model voice. */
const myTurn = () => {
  render(<MicButton text="frog" lang="en" />);
  fireEvent.click(screen.getByRole('button', { name: 'Say it' }));
  act(() => void vi.advanceTimersByTime(16000));
};

test('with demo mode off nothing ever pretends to have heard the child', () => {
  // No recognition at all: the honest fallback.
  myTurn();
  expect(screen.getByText('Record and compare')).toBeTruthy();
  act(() => void vi.advanceTimersByTime(30000));
  expect(screen.queryByText(/Demo|I heard you|Great job/)).toBeNull();
  cleanup();

  // Recognition that stays silent.
  vi.stubGlobal('SpeechRecognition', Fake);
  myTurn();
  fireEvent.click(screen.getByRole('button', { name: 'Tap and talk' }));
  act(() => void vi.advanceTimersByTime(30000));
  expect(screen.getByText("I didn't hear anything. Try again, a bit closer.")).toBeTruthy();
  expect(screen.queryByText(/Demo|I heard you|Great job/)).toBeNull();
  expect(useStore.getState().xp).toBe(40);
});

test('real speech is matched; demo mode is labelled when switched on', () => {
  vi.stubGlobal('SpeechRecognition', Fake);
  myTurn();
  fireEvent.click(screen.getByRole('button', { name: 'Tap and talk' }));
  act(() => void vi.advanceTimersByTime(400));
  act(() => {
    made[0].result('frog');
    made[0].onend?.();
  });
  expect(screen.getByText('I heard you! Wonderful!')).toBeTruthy();
  cleanup();
  useStore.getState().setComfort({ demoMode: true });
  myTurn();
  expect(screen.getByText('Demo mode: pretend listening')).toBeTruthy();
});

test('"Hear it" reads only the sentence, and slow clips are whole words', () => {
  for (const item of SKILL_ITEMS.filter((i) => i.kind !== 'chunk')) {
    expect(spokenText(item)).toBe(item.prompt);
  }
  for (const clip of CLIPS.filter((c) => c.slow)) expect(clip.text).toMatch(/^\p{L}+$/u);
});
