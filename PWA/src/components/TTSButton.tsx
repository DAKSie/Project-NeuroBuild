import { AppIcon } from './AppIcon';
import { useEffect, useState } from 'react';
import { simulateSpeech, speak, stopSpeaking, type Lang } from '../lib/tts';
import { Button } from './Button';

interface Props {
  text: string;
  lang: Lang;
  label: string;
  fallbackNote: string;
  soundOn?: boolean;
}

export function TTSButton({ text, lang, label, fallbackNote, soundOn = true }: Props) {
  // -1 means the visual fallback is hidden.
  const [word, setWord] = useState(-1);
  const words = text.split(/\s+/);

  useEffect(() => () => void stopSpeaking(), [text]);
  useEffect(() => setWord(-1), [text]);
  useEffect(() => {
    if (word < 0 || word >= words.length - 1) return;
    const next = setTimeout(() => setWord(word + 1), 600);
    return () => clearTimeout(next);
  }, [word, words.length]);

  const play = () => {
    if (!soundOn) simulateSpeech(text);
    if (!soundOn || !speak(text, lang, () => setWord(0))) setWord(0);
    else setWord(-1);
  };

  return (
    <div className="flex flex-col gap-2">
      <Button variant="secondary" onClick={play}>
        <AppIcon name="speaker" decorative />
        {label}
      </Button>
      {word >= 0 && (
        <p
          className="rise m-0 rounded-card border-[1.5px] border-dashed border-line p-3"
          role="status"
        >
          <span className="block text-sm text-ink-2">{fallbackNote}</span>
          {words.map((w, i) => (
            <span key={i} className={i === word ? 'rounded bg-surface font-bold underline' : ''}>
              {w}{' '}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
