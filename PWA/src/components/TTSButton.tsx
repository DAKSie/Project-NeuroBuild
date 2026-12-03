import { useEffect, useState } from 'react';
import { useT } from '../app/useT';
import { syllables } from '../lib/syllables';
import { simulateSpeech, type Lang } from '../lib/tts';
import { play, stop } from '../lib/voice';
import { useStore } from '../store/useStore';
import { AppIcon } from './AppIcon';
import { Button } from './Button';

interface Props {
  text: string;
  lang: Lang;
  label: string;
  /** Item id, to use its recording when there is one. */
  audioId?: string;
  slow?: boolean;
}

const STEP_MS = 450;

export function TTSButton({ text, lang, label, audioId, slow }: Props) {
  const t = useT();
  const soundOn = useStore((s) => s.comfortSettings.soundOn);
  // Which syllable is lit in the visual fallback; -1 hides it.
  const [lit, setLit] = useState(-1);
  const words = text.split(/\s+/).map((w) => syllables(w));
  const total = words.flat().length;

  useEffect(() => () => stop(), [text]);
  useEffect(() => setLit(-1), [text]);
  useEffect(() => {
    if (lit < 0 || lit >= total - 1) return;
    const next = setTimeout(() => setLit(lit + 1), STEP_MS);
    return () => clearTimeout(next);
  }, [lit, total]);

  const speakIt = () => {
    if (!soundOn) {
      simulateSpeech(text);
      setLit(0);
      return;
    }
    // With no voice the buddy still mouths the words while the syllables light up.
    const played = play(text, lang, { id: audioId, slow, onFail: () => setLit(0) });
    setLit(played === 'none' ? 0 : -1);
  };

  let count = 0;
  return (
    <div className="flex flex-col gap-2">
      <Button variant="secondary" onClick={speakIt}>
        <AppIcon name="speaker" decorative />
        {label}
      </Button>
      {lit >= 0 && (
        <div
          className="rise rounded-card border-[1.5px] border-dashed border-line p-3"
          role="status"
        >
          <p className="m-0 text-sm text-ink-2">
            {!soundOn
              ? t('Sound is off. Read along:', 'Nakapatay ang tunog. Sabayan:')
              : lang === 'fil'
                ? t(
                    'This device has no Filipino voice, try the sound button on another device',
                    'Walang boses na Filipino ang device na ito, subukan sa ibang device',
                  )
                : t(
                    'This device has no English voice, try the sound button on another device',
                    'Walang boses na Ingles ang device na ito, subukan sa ibang device',
                  )}
          </p>
          <p className="m-0 flex flex-wrap gap-x-3">
            {words.map((parts, w) => (
              <span key={w}>
                {parts.map((part, p) => {
                  const on = count++ === lit;
                  return (
                    <span
                      key={p}
                      className={`inline-block rounded border-2 px-0.5 ${on ? 'border-ink bg-surface font-bold' : 'border-transparent'}`}
                    >
                      {part}
                    </span>
                  );
                })}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}
