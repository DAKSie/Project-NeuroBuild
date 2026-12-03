import { useEffect } from 'react';
import { Navigate, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { BottomNav } from '../components/BottomNav';
import { useStore, type Tint } from '../store/useStore';
import { useT } from './useT';

/** Soft colors multiplied over the screen. Light enough to keep text contrast at AA. */
const TINT_COLORS: Record<Tint, string> = {
  cream: '#fffbef',
  peach: '#ffeadb',
  butter: '#fff4c2',
  sky: '#dcecfb',
};

const TAB_ROUTES = ['/home', '/friends', '/team-quest', '/me'];

export function Layout() {
  const t = useT();
  const language = useStore((s) => s.language);
  const comfort = useStore((s) => s.comfortSettings);
  const { pathname, key } = useLocation();
  const direction = useNavigationType() === 'POP' ? 'screen-back' : 'screen-forward';

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const { style } = document.documentElement;
    style.setProperty('--font-scale', String(comfort.fontScale));
    style.setProperty('--letter-spacing', `${comfort.letterSpacing}em`);
    style.setProperty('--tint', TINT_COLORS[comfort.tint]);
    document.documentElement.dataset.color = comfort.colorMode;
  }, [comfort]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col overflow-x-clip bg-bg">
      <main
        key={pathname}
        // The very first screen (key "default") appears in place.
        className={`flex flex-1 flex-col gap-4 p-4 ${key === 'default' ? '' : direction}`}
      >
        <Outlet />
      </main>
      {TAB_ROUTES.includes(pathname) && (
        <BottomNav
          items={[
            { to: '/home', icon: 'home', label: t('Home', 'Simula') },
            { to: '/buddy', icon: 'play', label: t('Play', 'Laro') },
            { to: '/friends', icon: 'friends', label: t('Friends', 'Kaibigan') },
            { to: '/me', icon: 'me', label: t('Me', 'Ako') },
          ]}
        />
      )}
    </div>
  );
}

/** Play screens need consent, a chosen avatar, and an age to pick difficulty from. */
export function RequireProfile() {
  const ready = useStore((s) => s.consent && s.onboarded);
  const known = useStore((s) => s.ageYears !== null);
  if (!ready) return <Navigate to="/welcome" replace />;
  return known ? <Outlet /> : <Navigate to="/about-you" replace />;
}
