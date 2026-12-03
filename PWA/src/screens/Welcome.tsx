import { Link } from 'react-router-dom';
import { useT } from '../app/useT';
import { buttonClass } from '../components/buttonClass';
import { Logo } from '../components/Logo';
import { useStore } from '../store/useStore';

export function Welcome() {
  const t = useT();
  const ready = useStore((s) => s.consent && s.onboarded);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <Logo />
      <h1 className="m-0 text-4xl">GabAi</h1>
      <p className="m-0 text-xl">{t('Learn, play, grow', 'Matuto, maglaro, lumago')}</p>
      <Link to={ready ? '/home' : '/grown-up'} className={`${buttonClass()} w-full`}>
        {t("Let's start", 'Simulan na')}
      </Link>
    </div>
  );
}
