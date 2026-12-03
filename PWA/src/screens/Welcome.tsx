import { LiveBuddy } from '../components/buddy/LiveBuddy';
import { useMoodOnOpen } from '../hooks/useBuddyMood';
import { AppIcon } from '../components/AppIcon';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { buttonClass } from '../components/buttonClass';
import { Logo } from '../components/Logo';
import { Sheet } from '../components/Sheet';
import { useInstall } from '../lib/install';
import { useStore } from '../store/useStore';

const HOLD_MS = 800;

const TIPS = [
  ['Let’s start, Continue, I am ready', 'Simulan na, Magpatuloy, Handa na ako'],
  ['Reading: pick “Red” (Filipino: “Pula”)', 'Pagbasa: piliin ang “Pula”'],
  ['Next, then “Yes, let’s go”', 'Susunod, tapos “Sige, tara”'],
  ['Sound Lab: tap the hat, then Next', 'Laro ng Tunog: piliin ang katugma, tapos Susunod'],
  [
    'Home bar: Play, Yes, then tap each highlighted box',
    'Sa ibaba: Laro, Sige, pindutin ang bawat maliwanag na kahon',
  ],
  ['Home bar: Friends, Play together, Team quest, Me', 'Sa ibaba: Kaibigan, Maglaro, Misyon, Ako'],
  ['To start over: hold the logo on this screen', 'Para umulit: pindutin nang matagal ang logo'],
];

export function Welcome() {
  const t = useT();
  const ready = useStore((s) => s.consent && s.onboarded);
  const install = useInstall();
  useMoodOnOpen('waving', 4000);
  const [sheet, setSheet] = useState<'reset' | 'tips' | null>(null);
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const release = () => clearTimeout(hold.current);
  useEffect(() => release, []);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <button
        type="button"
        aria-label={t('GabAi logo. Hold to reset the demo.', 'Logo ng GabAi. Diinan para umulit.')}
        className="cursor-default rounded-card border-0 bg-transparent p-0 select-none [-webkit-touch-callout:none]"
        onPointerDown={() => (hold.current = setTimeout(() => setSheet('reset'), HOLD_MS))}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onContextMenu={(e) => e.preventDefault()}
        // detail 0 means Enter or Space: the keyboard way in.
        onClick={(e) => e.detail === 0 && setSheet('reset')}
      >
        {/* The art bobs; the button holds still so a long press cannot slip off. */}
        <span className="bob block">
          <Logo />
        </span>
      </button>
      <h1 className="m-0 text-4xl">GabAi</h1>
      <LiveBuddy size="md" />
      <p className="m-0 text-xl">{t('Learn, play, grow', 'Matuto, maglaro, lumago')}</p>
      <Link to={ready ? '/home' : '/grown-up'} className={`${buttonClass()} w-full`}>
        {t("Let's start", 'Simulan na')}
      </Link>
      {install ? (
        <Button variant="secondary" className="w-full" onClick={install}>
          <AppIcon name="install" decorative />
          {t('Add GabAi to this device', 'Ilagay ang GabAi sa device')}
        </Button>
      ) : (
        <p className="m-0 text-sm text-ink-2">
          {t(
            'Tip: use your browser menu to add GabAi to the home screen.',
            'Tip: gamitin ang menu ng browser para ilagay ang GabAi sa home screen.',
          )}
        </p>
      )}
      <button
        type="button"
        className="min-h-14 border-0 bg-transparent px-4 text-sm text-ink-2 underline"
        onClick={() => setSheet('tips')}
      >
        {t('Demo tips', 'Gabay sa demo')}
      </button>

      {sheet === 'tips' && (
        <Sheet label={t('Demo tips', 'Gabay sa demo')} onClose={() => setSheet(null)}>
          <h2 className="m-0">{t('Demo tips', 'Gabay sa demo')}</h2>
          <ol className="m-0 flex flex-col gap-2 pl-6 text-left">
            {TIPS.map(([en, fil]) => (
              <li key={en} className="list-decimal">
                {t(en, fil)}
              </li>
            ))}
          </ol>
          <Button onClick={() => setSheet(null)}>{t('Close', 'Isara')}</Button>
        </Sheet>
      )}
      {sheet === 'reset' && (
        <Sheet label={t('Reset demo', 'I-reset ang demo')} onClose={() => setSheet(null)}>
          <h2 className="m-0">{t('Start the demo over?', 'Ulitin ang demo mula simula?')}</h2>
          <Button
            onClick={() => {
              useStore.getState().reset();
              setSheet(null);
            }}
          >
            {t('Reset demo', 'I-reset ang demo')}
          </Button>
          <Button variant="secondary" onClick={() => setSheet(null)}>
            {t('Cancel', 'Huwag muna')}
          </Button>
        </Sheet>
      )}
    </div>
  );
}
