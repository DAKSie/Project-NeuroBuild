import { HintBuddy } from '../components/buddy/LiveBuddy';
import { useMoodOnOpen } from '../hooks/useBuddyMood';
import { AppIcon } from '../components/AppIcon';
import { useState } from 'react';
import { useActivity, useFinish } from '../app/useActivity';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { NumberLine } from '../components/NumberLine';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { checkNumber } from '../lib/check';
import { useStore } from '../store/useStore';

export function NumberLinePlay() {
  const t = useT();
  const activity = useActivity('number');
  const finish = useFinish();
  useMoodOnOpen('idle');
  const language = useStore((s) => s.language);
  const soundOn = useStore((s) => s.comfortSettings.soundOn);
  const [value, setValue] = useState(0);
  const question = t(`Where does ${activity.target} go?`, `Saan napupunta ang ${activity.target}?`);

  return (
    <>
      <TopBar title={t('Number sense', 'Mga numero')} />
      <HintBuddy activityId={activity.id} />
      <h2 className="m-0 text-3xl">{question}</h2>
      <TTSButton
        text={question}
        lang={language}
        soundOn={soundOn}
        label={t('Hear it', 'Pakinggan')}
        fallbackNote={t('No voice right now. Read along:', 'Walang boses ngayon. Sabayan:')}
      />
      <p className="m-0">
        <AppIcon name="pointer" decorative />{' '}
        {t('Slide the balloon along the line.', 'Ilipat ang lobo sa linya.')}
      </p>
      <NumberLine value={value} onChange={setValue} label={question} />
      <Button
        className="mt-auto"
        onClick={() => finish(activity.id, 'number', checkNumber(activity, value))}
      >
        {t('Check', 'Tingnan')}
      </Button>
    </>
  );
}
