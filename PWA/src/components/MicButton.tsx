import { useEffect, useRef, useState } from 'react';
import { useT } from '../app/useT';
import { soundsClose } from '../lib/check';
import type { Lang } from '../lib/tts';
import { play } from '../lib/voice';
import { useStore } from '../store/useStore';
import { AppIcon } from './AppIcon';
import { Button } from './Button';

const LISTEN_MS = 1800;

interface Recognizer {
  lang: string;
  onresult: ((e: { results: { 0: { transcript: string } }[] }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
}
type RecognizerClass = new () => Recognizer;

const recognition = () => {
  const w = window as {
    SpeechRecognition?: RecognizerClass;
    webkitSpeechRecognition?: RecognizerClass;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

type State = 'idle' | 'ready' | 'listening' | 'heard' | 'tried';

/**
 * The model voice first, then the child's turn. Listening is scripted unless a grown-up turned
 * on the experimental real mic. We never record or store audio, and the answer is always kind.
 */
export function MicButton({ text, lang }: { text: string; lang: Lang }) {
  const t = useT();
  const realMic = useStore((s) => s.comfortSettings.realMic);
  const [state, setState] = useState<State>('idle');
  const active = useRef<Recognizer>(undefined);
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => setState('idle'), [text]);
  useEffect(() => {
    // The scripted listener, also the safety net if real listening never answers.
    if (state !== 'listening') return;
    const done = setTimeout(() => setState('heard'), active.current ? 8000 : LISTEN_MS);
    return () => clearTimeout(done);
  }, [state]);

  const listen = () => {
    active.current = undefined;
    const Real = realMic ? recognition() : undefined;
    if (Real) {
      try {
        const r = new Real();
        r.lang = lang === 'fil' ? 'fil-PH' : 'en-PH';
        r.onresult = (e) =>
          setState(soundsClose(e.results[0][0].transcript, text) ? 'heard' : 'tried');
        // Unsupported, denied or silent: carry on with a success.
        r.onerror = () => setState('heard');
        r.onend = () => setState((s) => (s === 'listening' ? 'heard' : s));
        r.start();
        active.current = r;
      } catch {
        active.current = undefined;
      }
    }
    setState('listening');
  };

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="secondary"
        disabled={state === 'listening'}
        onClick={() => {
          if (state === 'ready') return listen();
          play(text, lang);
          setState('ready');
        }}
      >
        <AppIcon name="microphone" decorative />
        {state === 'ready'
          ? t('Your turn: tap to talk', 'Ikaw naman: pindutin')
          : t('Say it', 'Sabihin')}
      </Button>
      <p role="status" className="m-0 text-center empty:hidden">
        {state === 'ready' &&
          realMic &&
          t(
            'Your browser may ask to use the microphone. It is only for hearing you try.',
            'Maaaring humingi ang browser na gamitin ang mikropono. Para lang marinig ka.',
          )}
        {state === 'listening' && t('I am listening…', 'Nakikinig ako…')}
        {state === 'heard' && t('I heard you try. Great job!', 'Narinig kitang sumubok. Magaling!')}
        {state === 'tried' &&
          t('Nice try! I love hearing you.', 'Magandang subok! Gusto kitang marinig.')}
      </p>
    </div>
  );
}
