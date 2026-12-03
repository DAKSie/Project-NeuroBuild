/** The only pretend listening in the app. It refuses to run unless Demo mode is on. */
import { useEffect, useState } from 'react';
import { useT } from '../app/useT';
import { useStore } from '../store/useStore';
import { Button } from './Button';

const PRETEND_MS = 1800;

export function DemoListen() {
  const t = useT();
  const demo = useStore((s) => s.comfortSettings.demoMode);
  const [state, setState] = useState<'idle' | 'listening' | 'done'>('idle');
  useEffect(() => {
    if (state !== 'listening') return;
    const done = setTimeout(() => setState('done'), PRETEND_MS);
    return () => clearTimeout(done);
  }, [state]);
  if (!demo) return null;
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-dashed border-retry p-3 text-center">
      <p className="m-0 font-bold">
        {t('Demo mode: pretend listening', 'Demo mode: kunwaring pakikinig')}
      </p>
      <Button
        variant="secondary"
        disabled={state === 'listening'}
        onClick={() => setState('listening')}
      >
        {t('Pretend to talk', 'Kunwaring magsalita')}
      </Button>
      <p role="status" className="m-0 empty:hidden">
        {state === 'listening' && t('Pretending to listen…', 'Kunwaring nakikinig…')}
        {state === 'done' &&
          t('Demo success (nothing was heard)', 'Demo: tagumpay (walang narinig)')}
      </p>
    </div>
  );
}
