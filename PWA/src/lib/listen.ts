/**
 * One listening attempt with the browser's speech recognition, as a small state machine.
 * It never reports success it did not get, and it never stays "listening" forever.
 */
import { isSpeaking, onSpeaking } from './tts';

export type ListenState =
  'idle' | 'starting' | 'listening' | 'hearing' | 'processing' | 'done' | 'error';

export interface Alternative {
  transcript: string;
  confidence: number;
}

export interface Heard {
  state: ListenState;
  interim: string;
  final: string;
  alternatives: Alternative[];
  errorCode: string | null;
  errorMessage: string;
  /** The language code actually in use. */
  lang: string;
}

export const NOTHING: Heard = {
  state: 'idle',
  interim: '',
  final: '',
  alternatives: [],
  errorCode: null,
  errorMessage: '',
  lang: '',
};

export const FALLBACK: Record<string, string> = { 'fil-PH': 'tl-PH', 'en-PH': 'en-US' };
export const SILENCE_MS = 7000;
export const GIVE_UP_MS = 3000;
export const QUIET_MS = 400;

type Result = { isFinal: boolean; length: number } & ArrayLike<Alternative>;
export interface Recognizer {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
  onsoundstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onspeechend: (() => void) | null;
  onsoundend: (() => void) | null;
  onaudioend: (() => void) | null;
  onresult: ((e: { results: ArrayLike<Result> }) => void) | null;
  onerror: ((e: { error: string; message?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
export type RecognizerClass = new () => Recognizer;

export function recognizerClass() {
  const w = window as {
    SpeechRecognition?: RecognizerClass;
    webkitSpeechRecognition?: RecognizerClass;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

interface Hooks {
  onChange: (heard: Heard) => void;
  /** Stops anything playing, so the mic never hears the buddy. */
  silence: () => void;
  onLog?: (event: string) => void;
}

const quietly = (act: () => void) => {
  try {
    act();
  } catch {
    // Stopping a recognizer that already stopped is fine.
  }
};

export function listen(Recognition: RecognizerClass, lang: string, hooks: Hooks) {
  let heard: Heard = { ...NOTHING, lang };
  let current: Recognizer | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let over = false;
  let retried = false;

  const set = (patch: Partial<Heard>) => {
    heard = { ...heard, ...patch };
    hooks.onChange(heard);
  };
  const detach = () => {
    if (!current) return;
    current.onstart = current.onspeechstart = current.onspeechend = null;
    current.onresult = current.onerror = current.onend = null;
  };
  const finish = (patch: Partial<Heard>) => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    detach();
    set(patch);
  };
  const settle = () =>
    finish(
      heard.alternatives.length
        ? { state: 'done', errorCode: null }
        : { state: 'error', errorCode: heard.errorCode ?? 'no-speech' },
    );
  /** Asks the recognizer to wrap up, and wraps up for it if it stays silent. */
  const close = () => {
    clearTimeout(timer);
    set({ state: 'processing' });
    quietly(() => current?.stop());
    timer = setTimeout(() => {
      quietly(() => current?.abort());
      settle();
    }, GIVE_UP_MS);
  };
  const wait = () => {
    clearTimeout(timer);
    timer = setTimeout(close, SILENCE_MS);
  };
  const fallBack = () => {
    const next = FALLBACK[heard.lang];
    if (retried || !next) return false;
    retried = true;
    detach();
    quietly(() => current?.abort());
    hooks.onLog?.(`retrying with ${next}`);
    begin(next);
    return true;
  };

  function begin(code: string) {
    hooks.silence();
    // A new instance every time: reusing one throws if it is still winding down.
    const r = new Recognition();
    current = r;
    const log = (event: string) => hooks.onLog?.(`${event} (${code})`);
    set({ state: 'starting', lang: code, errorCode: null, errorMessage: '' });
    r.lang = code;
    r.interimResults = true;
    r.maxAlternatives = 5;
    r.continuous = false;
    r.onaudiostart = () => log('onaudiostart');
    r.onsoundstart = () => log('onsoundstart');
    r.onsoundend = () => log('onsoundend');
    r.onaudioend = () => log('onaudioend');
    r.onstart = () => {
      log('onstart');
      set({ state: 'listening' });
      wait();
    };
    r.onspeechstart = () => {
      log('onspeechstart');
      set({ state: 'hearing' });
      wait();
    };
    r.onspeechend = () => {
      log('onspeechend');
      close();
    };
    r.onresult = (e) => {
      log('onresult');
      const results = Array.from(e.results);
      const last = results.find((x) => x.isFinal);
      if (last) {
        const alternatives = Array.from(last, (a) => ({
          transcript: a.transcript,
          confidence: a.confidence,
        }));
        set({ state: 'processing', final: alternatives[0].transcript, alternatives, interim: '' });
      } else {
        set({ state: 'hearing', interim: results.map((x) => x[0].transcript).join(' ') });
      }
      wait();
    };
    r.onerror = (e) => {
      log(`onerror ${e.error}`);
      if (e.error === 'language-not-supported' && fallBack()) return;
      set({ errorCode: e.error, errorMessage: e.message ?? '' });
      settle();
    };
    r.onend = () => {
      log('onend');
      settle();
    };
    wait();
    try {
      r.start();
    } catch (error) {
      log(`start failed: ${String(error)}`);
      if (!fallBack()) {
        finish({ state: 'error', errorCode: 'start-failed', errorMessage: String(error) });
      }
    }
  }

  begin(lang);
  return {
    stop: () => !over && close(),
    abort: () => {
      const r = current;
      finish({ state: 'idle' });
      quietly(() => r?.abort());
    },
  };
}

/** Runs once nothing is playing, after a short settle. Returns a way to cancel. */
export function afterQuiet(run: () => void, delay = QUIET_MS) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let off: (() => void) | undefined;
  const soon = () => {
    off?.();
    clearTimeout(timer);
    timer = setTimeout(run, delay);
  };
  if (isSpeaking()) {
    off = onSpeaking((speaking) => !speaking && soon());
    // A voice that never says it ended must not block the child forever.
    timer = setTimeout(soon, 15000);
  } else {
    soon();
  }
  return () => {
    off?.();
    clearTimeout(timer);
  };
}

interface Explanation {
  kid: [en: string, fil: string];
  dev: string;
}

const BLOCKED: Explanation['kid'] = [
  'The microphone is blocked. Ask a grown-up to allow it.',
  'Nakaharang ang mikropono. Magpatulong sa nakatatanda para payagan ito.',
];

const ERRORS: Record<string, Explanation> = {
  'not-allowed': { kid: BLOCKED, dev: 'Permission denied for the microphone or recognition.' },
  'service-not-allowed': { kid: BLOCKED, dev: 'The browser refused the speech service.' },
  'no-speech': {
    kid: [
      "I didn't hear anything. Try again, a bit closer.",
      'Wala akong narinig. Subukan ulit nang mas malapit.',
    ],
    dev: 'Recognition ended without speech.',
  },
  'audio-capture': {
    kid: ['I cannot find a microphone.', 'Wala akong makitang mikropono.'],
    dev: 'No audio input, or another app is holding the microphone.',
  },
  network: {
    kid: ['Listening needs the internet right now.', 'Kailangan ng internet para makinig ngayon.'],
    dev: 'The browser speech service could not be reached.',
  },
  'language-not-supported': {
    kid: [
      'This device cannot listen in this language yet.',
      'Hindi pa kayang makinig ng device sa wikang ito.',
    ],
    dev: 'The recognizer rejected the language code and its fallback.',
  },
  aborted: {
    kid: ['I stopped listening.', 'Tumigil na akong makinig.'],
    dev: 'Recognition was aborted.',
  },
  'bad-grammar': {
    kid: ['Listening did not work this time.', 'Hindi gumana ang pakikinig ngayon.'],
    dev: 'Grammar error reported by the recognizer.',
  },
  'start-failed': {
    kid: ['Listening could not start.', 'Hindi nakapagsimula ang pakikinig.'],
    dev: 'start() threw.',
  },
  unsupported: {
    kid: [
      'This browser cannot understand speech.',
      'Hindi nakakaintindi ng salita ang browser na ito.',
    ],
    dev: 'SpeechRecognition is not available.',
  },
};

export const explain = (code: string): Explanation =>
  ERRORS[code] ?? {
    kid: ['Listening did not work this time.', 'Hindi gumana ang pakikinig ngayon.'],
    dev: `Unknown error code: ${code}`,
  };

/** Silence or a cancel deserve another try; anything else needs the record-and-compare way. */
export const cannotListen = (code: string) => code !== 'no-speech' && code !== 'aborted';
