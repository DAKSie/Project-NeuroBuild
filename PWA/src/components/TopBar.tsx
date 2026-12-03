import { AppIcon } from './AppIcon';
import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useT } from '../app/useT';

interface Props {
  title: string;
  backLabel?: string;
  right?: ReactNode;
}

export function TopBar({ title, backLabel, right }: Props) {
  const t = useT();
  const navigate = useNavigate();
  const { key } = useLocation();
  return (
    <header className="flex items-center gap-3">
      <button
        type="button"
        aria-label={backLabel ?? t('Go back', 'Bumalik')}
        className="grid size-14 shrink-0 place-items-center rounded-full border-[1.5px] border-line bg-surface active:scale-[0.97]"
        // A fresh visit has no history, so go home instead of leaving the app.
        onClick={() => (key === 'default' ? navigate('/home') : navigate(-1))}
      >
        <AppIcon name="back" decorative />
      </button>
      <h1 className="m-0 min-w-0 flex-1">{title}</h1>
      {right}
    </header>
  );
}
