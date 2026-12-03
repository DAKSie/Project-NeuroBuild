import { useMoodOnOpen } from '../hooks/useBuddyMood';
import { AppIcon } from '../components/AppIcon';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { FeedbackState } from '../app/useActivity';
import { useHint } from '../app/useBuddy';
import { useT } from '../app/useT';
import { LiveBuddy } from '../components/buddy/LiveBuddy';
import { Button } from '../components/Button';
import { buttonClass } from '../components/buttonClass';
import { HintBubble } from '../components/HintBubble';

export function FeedbackTryAgain() {
  const t = useT();
  const navigate = useNavigate();
  const state = useLocation().state as FeedbackState | null;
  // A moment of encouragement before the buddy turns to the hint.
  useMoodOnOpen('encouraging');
  const hint = useHint(state?.activityId ?? '', state?.misses ?? 1, 1600);
  if (!state) return <Navigate to="/home" replace />;
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <LiveBuddy />
      <h1 className="m-0">{t('Good try!', 'Magandang subok!')}</h1>
      <p className="m-0">{t('Trying is how we grow.', 'Sa pagsubok tayo lumalago.')}</p>
      <p className="m-0 rounded-full border-2 border-retry bg-surface px-6 py-2 font-bold">
        <AppIcon name="streak" decorative /> +{state.xp} XP {t('for trying', 'sa pagsubok')}
      </p>
      <div className="w-full text-left">
        <HintBubble text={hint} thinkingLabel={t('Thinking', 'Nag-iisip')} />
      </div>
      <Button
        className="w-full"
        onClick={() =>
          navigate(state.retryPath, { replace: true, state: { fromBuddy: state.fromBuddy } })
        }
      >
        {t('Try again', 'Subukan ulit')}
      </Button>
      <Link to="/home" className={`${buttonClass('secondary')} w-full`}>
        {t('Back home', 'Bumalik sa simula')}
      </Link>
    </div>
  );
}
