import { useRegisterSW } from 'virtual:pwa-register/react';
import { useT } from '../app/useT';
import { Button } from './Button';

/** Registers the service worker and says so the first time everything is cached. */
export function OfflineToast() {
  const t = useT();
  const {
    offlineReady: [ready, setReady],
  } = useRegisterSW();
  if (!ready) return null;
  return (
    <div
      role="status"
      className="rise fixed inset-x-4 bottom-20 z-20 mx-auto flex max-w-[448px] items-center gap-3 rounded-card border-2 border-success bg-bg p-3"
    >
      <span className="flex-1">
        <span aria-hidden="true">✅ </span>
        {t('Ready to work offline', 'Gagana na kahit walang internet')}
      </span>
      <Button variant="secondary" onClick={() => setReady(false)}>
        OK
      </Button>
    </div>
  );
}
