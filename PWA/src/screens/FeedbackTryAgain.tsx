import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { FeedbackState } from '../app/useActivity';
import { useT } from '../app/useT';
import { BuddyAvatar } from '../components/BuddyAvatar';
import { Button } from '../components/Button';
import { buttonClass } from '../components/buttonClass';

export function FeedbackTryAgain() {
  const t = useT();
  const navigate = useNavigate();
  const state = useLocation().state as FeedbackState | null;
  if (!state) return <Navigate to="/home" replace />;
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <span className="bob">
        <BuddyAvatar size="8rem" />
      </span>
      <h1 className="m-0">{t('Good try!', 'Magandang subok!')}</h1>
      <p className="m-0">{t('Trying is how we grow.', 'Sa pagsubok tayo lumalago.')}</p>
      <p className="m-0 rounded-full border-2 border-retry bg-surface px-6 py-2 font-bold">
        <span aria-hidden="true">🌱 </span>+{state.xp} XP {t('for trying', 'sa pagsubok')}
      </p>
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
