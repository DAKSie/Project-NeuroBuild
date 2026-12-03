import { createHashRouter, Navigate, type RouteObject } from 'react-router-dom';
import { Avatar } from '../screens/Avatar';
import { BuddyScreen } from '../screens/Buddy';
import { FeedbackCorrect } from '../screens/FeedbackCorrect';
import { FeedbackTryAgain } from '../screens/FeedbackTryAgain';
import { Reading } from '../screens/Reading';
import { Friends } from '../screens/Friends';
import { GrownUp } from '../screens/GrownUp';
import { Me } from '../screens/Me';
import { PlayTogether } from '../screens/PlayTogether';
import { SkillPlay } from '../screens/SkillPlay';
import { Track, Tracks } from '../screens/Tracks';
import { TeamQuest } from '../screens/TeamQuest';
import { AboutYou } from '../screens/AboutYou';
import { GrownUpSettings } from '../screens/GrownUpSettings';
import { Underline } from '../screens/Underline';
import { WarmUp } from '../screens/WarmUp';
import { Home } from '../screens/Home';
import { Welcome } from '../screens/Welcome';
import { Layout, RequireProfile } from './Layout';

const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/dev/buddy',
        lazy: async () => ({ Component: (await import('../screens/BuddyGallery')).default }),
      },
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
      {
        // Also in production: grown-ups open it to test a real device.
        path: '/dev/mic',
        lazy: async () => ({ Component: (await import('../screens/MicLab')).default }),
      },
      { path: '/welcome', element: <Welcome /> },
      { path: '/grown-up', element: <GrownUp /> },
      { path: '/avatar', element: <Avatar /> },
      { path: '/about-you', element: <AboutYou /> },
      {
        element: <RequireProfile />,
        children: [
          { path: '/home', element: <Home /> },
          { path: '/buddy', element: <BuddyScreen /> },
          { path: '/play/reading', element: <Reading /> },
          { path: '/play/underline', element: <Underline /> },
          { path: '/warm-up', element: <WarmUp /> },
          { path: '/grown-up-settings', element: <GrownUpSettings /> },
          { path: '/friends', element: <Friends /> },
          { path: '/play/together', element: <PlayTogether /> },
          { path: '/team-quest', element: <TeamQuest /> },
          { path: '/me', element: <Me /> },
          { path: '/tracks', element: <Tracks /> },
          { path: '/tracks/:track', element: <Track /> },
          { path: '/play/skill/:kind', element: <SkillPlay /> },
          { path: '/feedback/correct', element: <FeedbackCorrect /> },
          { path: '/feedback/try-again', element: <FeedbackTryAgain /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/welcome" replace /> },
];

export const router = createHashRouter(routes);
