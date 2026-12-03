import { createHashRouter, Navigate } from 'react-router-dom';

function Shell() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-[480px] place-content-center justify-items-center gap-4 bg-bg p-6">
      <div className="rounded-card bg-ink p-4">
        <img src="./logo.svg" alt="" width="160" height="120" />
      </div>
      <h1>GabAi</h1>
    </main>
  );
}

export const router = createHashRouter([
  { path: '/', element: <Shell /> },
  { path: '*', element: <Navigate to="/" replace /> },
]);
