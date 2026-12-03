import { createHashRouter, Navigate, type RouteObject } from 'react-router-dom';
import { Avatar } from '../screens/Avatar';
import { GrownUp } from '../screens/GrownUp';
import { Home } from '../screens/Home';
import { Welcome } from '../screens/Welcome';
import { Layout, RequireProfile } from './Layout';

const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/dev/components',
        lazy: async () => ({ Component: (await import('../screens/Gallery')).default }),
      },
    ]
  : [];

export const routes: RouteObject[] = [
  ...devRoutes,
  {
    element: <Layout />,
    children: [
      { path: '/welcome', element: <Welcome /> },
      { path: '/grown-up', element: <GrownUp /> },
      { path: '/avatar', element: <Avatar /> },
      { element: <RequireProfile />, children: [{ path: '/home', element: <Home /> }] },
    ],
  },
  { path: '*', element: <Navigate to="/welcome" replace /> },
];

export const router = createHashRouter(routes);
