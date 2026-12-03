import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { BottomNav } from '../components/BottomNav';
import { useStore } from '../store/useStore';
import { useT } from './useT';

const TAB_ROUTES = ['/home', '/friends', '/team-quest', '/me'];

export function Layout() {
  const t = useT();
  const language = useStore((s) => s.language);
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col overflow-x-clip bg-bg">
      <main key={pathname} className="flex flex-1 flex-col gap-4 p-4">
        <Outlet />
      </main>
      {TAB_ROUTES.includes(pathname) && (
        <BottomNav
          items={[
            { to: '/home', icon: '🏠', label: t('Home', 'Simula') },
            { to: '/buddy', icon: '🎈', label: t('Play', 'Laro') },
            { to: '/friends', icon: '🤝', label: t('Friends', 'Kaibigan') },
            { to: '/me', icon: '🌟', label: t('Me', 'Ako') },
          ]}
        />
      )}
    </div>
  );
}

/** Play screens need grown-up consent and a chosen avatar. */
export function RequireProfile() {
  const ready = useStore((s) => s.consent && s.onboarded);
  return ready ? <Outlet /> : <Navigate to="/welcome" replace />;
}
