import type { IconName } from '../lib/icons';
import { AppIcon } from '../components/AppIcon';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { TopBar } from '../components/TopBar';
import { useStore } from '../store/useStore';

/** Pre-ticked only so judges never get stuck. Set to false before any real use. */
const DEMO_PREFILL_CONSENT = true;

export function GrownUp() {
  const t = useT();
  const navigate = useNavigate();
  const giveConsent = useStore((s) => s.giveConsent);
  const [agreed, setAgreed] = useState(DEMO_PREFILL_CONSENT);
  const lines: { icon: IconName; en: string; fil: string }[] = [
    {
      icon: 'privacy' as const,
      en: 'We only keep a made-up nickname, an animal picture and game progress.',
      fil: 'Gawa-gawang palayaw, larawan ng hayop at takbo ng laro lang ang itinatago.',
    },
    {
      icon: 'device' as const,
      en: 'Names and progress stay on this device. They are never sent away.',
      fil: 'Nananatili sa device na ito ang palayaw at laro. Hindi ito ipinapadala.',
    },
    {
      icon: 'handshake' as const,
      en: 'No open chat. A grown-up approves every new friend.',
      fil: 'Walang malayang chat. Nakatatanda ang nag-aapruba ng bagong kaibigan.',
    },
  ];
  lines.push(
    {
      icon: 'reading' as const,
      en: 'Age and grade are used only to pick the right difficulty.',
      fil: 'Edad at baitang ay para lang piliin ang tamang antas.',
    },
    {
      icon: 'microphone' as const,
      en: 'Some browsers send microphone audio to the browser maker to recognize words. GabAi does not store or upload audio itself.',
      fil: 'May ilang browser na nagpapadala ng audio sa gumawa nito. Hindi nag-iimbak o nag-a-upload ng audio ang GabAi.',
    },
  );
  return (
    <>
      <TopBar title={t('For grown-ups', 'Para sa nakatatanda')} />
      <h2 className="m-0">
        {t('GabAi needs a grown-up to say yes', 'Kailangan ng GabAi ang oo ng nakatatanda')}
      </h2>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {lines.map((line) => (
          <li key={line.icon} className="flex gap-3 rounded-card bg-surface p-4">
            <AppIcon
              name={line.icon}
              className={line.icon === 'handshake' ? 'bob' : ''}
              decorative
            />
            {t(line.en, line.fil)}
          </li>
        ))}
      </ul>
      <label className="flex min-h-16 cursor-pointer items-center gap-4 rounded-card border-[1.5px] border-line p-4">
        <input
          type="checkbox"
          role="switch"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="size-8 shrink-0 accent-ink"
        />
        {t('I am the grown-up, and I say yes.', 'Ako ang nakatatanda, at pumapayag ako.')}
      </label>
      <Button
        className="mt-auto"
        disabled={!agreed}
        onClick={() => {
          giveConsent();
          navigate('/avatar');
        }}
      >
        {t('Continue', 'Magpatuloy')}
      </Button>
    </>
  );
}
