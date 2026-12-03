import { useSyncExternalStore } from 'react';

type InstallPrompt = Event & { prompt: () => Promise<unknown> };

let pending: InstallPrompt | null = null;
const listeners = new Set<() => void>();
const set = (next: InstallPrompt | null) => {
  pending = next;
  listeners.forEach((notify) => notify());
};

// The browser may fire this before any screen mounts, so listen as soon as the app loads.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  set(e as InstallPrompt);
});
window.addEventListener('appinstalled', () => set(null));

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

/** A function that opens the install prompt, or null when the browser offers none. */
export function useInstall() {
  const event = useSyncExternalStore(subscribe, () => pending);
  if (!event) return null;
  return () => {
    set(null); // each event can only be used once
    void event.prompt();
  };
}
