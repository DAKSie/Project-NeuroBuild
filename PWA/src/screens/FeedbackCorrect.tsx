import { AppIcon } from '../components/AppIcon';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { FeedbackState } from '../app/useActivity';
import { useT } from '../app/useT';
import { BuddyAvatar } from '../components/BuddyAvatar';
import { Button } from '../components/Button';
import { CountUp } from '../components/CountUp';
import { ProgressBar } from '../components/ProgressBar';
import { QUEST_MAX } from '../lib/xp';
import { questThisWeek, useStore } from '../store/useStore';

export function FeedbackCorrect() {
  const t = useT();
  const navigate = useNavigate();
  const state = useLocation().state as FeedbackState | null;
  const quest = useStore(questThisWeek);

  useEffect(() => {
    void confetti({
      particleCount: 40,
      spread: 60,
      startVelocity: 25,
      origin: { y: 0.35 },
      disableForReducedMotion: true,
    });
    // Confetti belongs to this screen only: it must not drift onto the next one.
    return () => {
      confetti.reset();
    };
  }, []);

  if (!state) return <Navigate to="/home" replace />;
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <span className="bob">
        <BuddyAvatar mood="cheer" size="8rem" />
      </span>
      <h1 className="m-0">{t('You did it!', 'Nagawa mo!')}</h1>
      <p className="m-0">{t('Your careful work paid off.', 'Nagbunga ang tiyaga mo.')}</p>
      {state.note && (
        <p className="m-0 font-bold">
          {state.note === 'smoother' && t('Smoother than last time!', 'Mas madulas kaysa dati!')}
          {state.note === 'steady' && t('Nice steady warm-up!', 'Maayos na pampainit!')}
          {state.note === 'first' &&
            t('You set your first warm-up pace!', 'Nagawa mo ang unang bilis mo!')}
        </p>
      )}
      <p className="m-0 rounded-full border-2 border-xp bg-surface px-6 py-2 text-3xl font-bold">
        <AppIcon name="xp" size={36} decorative /> +<CountUp to={state.xp} /> XP
      </p>
      <div className="w-full">
        <ProgressBar value={quest} max={QUEST_MAX} label={t('Team quest', 'Misyon ng tropa')} />
      </div>
      <Button className="w-full" onClick={() => navigate(state.fromBuddy ? '/home' : '/buddy')}>
        {t('Next', 'Susunod')}
      </Button>
    </div>
  );
}
