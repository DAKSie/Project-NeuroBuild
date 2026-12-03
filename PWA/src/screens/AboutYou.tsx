import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useT } from '../app/useT';
import { AgePicker, GradePicker } from '../components/AboutPickers';
import { Button } from '../components/Button';
import { LiveBuddy } from '../components/buddy/LiveBuddy';
import { Sheet } from '../components/Sheet';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { useMoodOnOpen } from '../hooks/useBuddyMood';
import type { Grade } from '../lib/difficulty';
import { useStore } from '../store/useStore';

/** Only age and grade are kept, and only to pick difficulty. */
export function AboutYou() {
  const t = useT();
  const navigate = useNavigate();
  const consent = useStore((s) => s.consent);
  const language = useStore((s) => s.language);
  const [age, setAge] = useState<number | null>(null);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [step, setStep] = useState<'age' | 'grade'>('age');
  const [help, setHelp] = useState(false);
  useMoodOnOpen('idle');
  if (!consent) return <Navigate to="/grown-up" replace />;

  const finish = (picked: Grade) => {
    if (age === null) return;
    useStore.getState().setAbout(age, picked);
    navigate('/warm-up');
  };

  return (
    <>
      <TopBar title={t('About you', 'Tungkol sa iyo')} />
      <div className="flex justify-center">
        <LiveBuddy size="md" />
      </div>
      {step === 'age' ? (
        <>
          <AgePicker value={age} onPick={setAge} />
          <TTSButton
            text={t('How old are you?', 'Ilang taon ka na?')}
            lang={language}
            label={t('Hear it', 'Pakinggan')}
          />
          <Button className="mt-auto" disabled={age === null} onClick={() => setStep('grade')}>
            {t('Next', 'Susunod')}
          </Button>
        </>
      ) : (
        <>
          <GradePicker
            value={grade}
            onPick={(g) => {
              setGrade(g);
              if (g === 'unsure') setHelp(true);
            }}
          />
          <TTSButton
            text={t('What grade are you in?', 'Anong baitang ka na?')}
            lang={language}
            label={t('Hear it', 'Pakinggan')}
          />
          <Button disabled={!grade} onClick={() => grade && finish(grade)}>
            {t('Next', 'Susunod')}
          </Button>
        </>
      )}
      {help && (
        <Sheet
          label={t('Ask a grown-up to help', 'Magpatulong sa nakatatanda')}
          onClose={() => setHelp(false)}
        >
          <h2 className="m-0">{t('Ask a grown-up to help', 'Magpatulong sa nakatatanda')}</h2>
          <p className="m-0">
            {t(
              'You can pick your grade together, or keep going without it.',
              'Puwede ninyong piliin ang baitang nang sabay, o magpatuloy nang wala ito.',
            )}
          </p>
          <Button onClick={() => finish('unsure')}>{t('Keep going', 'Magpatuloy')}</Button>
          <Button variant="secondary" onClick={() => setHelp(false)}>
            {t('Pick a grade', 'Pumili ng baitang')}
          </Button>
        </Sheet>
      )}
    </>
  );
}
