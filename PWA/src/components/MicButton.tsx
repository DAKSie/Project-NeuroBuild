import { useEffect, useState } from 'react';
import { useT } from '../app/useT';
import { AppIcon } from './AppIcon';
import { Button } from './Button';

const LISTEN_MS = 1800;

/** Scripted: no microphone is opened. It listens for a moment, then cheers. */
export function MicButton() {
  const t = useT();
  const [mic, setMic] = useState<'idle' | 'listening' | 'done'>('idle');
  useEffect(() => {
    if (mic !== 'listening') return;
    const done = setTimeout(() => setMic('done'), LISTEN_MS);
    return () => clearTimeout(done);
  }, [mic]);
  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="secondary"
        disabled={mic === 'listening'}
        onClick={() => setMic('listening')}
      >
        <AppIcon name="microphone" decorative />
        {t('Say it', 'Sabihin')}
      </Button>
      <p role="status" className="m-0 text-center empty:hidden">
        {mic === 'listening' && t('I am listening…', 'Nakikinig ako…')}
        {mic === 'done' && t('I heard you try. Great job!', 'Narinig kitang sumubok. Magaling!')}
      </p>
    </div>
  );
}
