import { RouterProvider } from 'react-router-dom';
import { OfflineToast } from '../components/OfflineToast';
import { router } from './router';

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <OfflineToast />
    </>
  );
}
