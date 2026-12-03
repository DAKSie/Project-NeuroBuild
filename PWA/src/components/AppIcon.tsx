/** The only file that talks to Iconify. */
import { _api, addAPIProvider, Icon, loadIcons } from '@iconify/react';
import { ICONS, type IconName } from '../lib/icons';

const API = 'https://api.iconify.design';
/** Must match the runtime cache name in vite.config.ts. */
const CACHE = 'iconify';

// One host only (no backup mirrors), so every icon request is one the offline cache knows.
addAPIProvider('', { resources: [API] });

const requested = new Set<string>();
_api.setFetch((input, init) => {
  requested.add(String(input));
  return fetch(input, init);
});

/** The first visit fetches before the service worker is in control, so store those replies too. */
async function keepForOffline() {
  const cache = await caches.open(CACHE);
  await Promise.all([...requested].map(async (url) => (await cache.match(url)) ?? cache.add(url)));
}

let prefetched: Promise<boolean> | undefined;

/** Loads every icon once. Resolves true when all of them are loaded and cached. */
export function prefetchIcons() {
  return (prefetched ??= new Promise<boolean>((resolve) => {
    loadIcons(Object.values(ICONS), (_loaded, missing, pending) => {
      if (!pending.length) resolve(!missing.length);
    });
  }).then((all) =>
    all
      ? keepForOffline().then(
          () => true,
          () => false,
        )
      : false,
  ));
}

interface Props {
  name: IconName;
  size?: number;
  /** Required when the icon is the only content of a button, or carries meaning by itself. */
  label?: string;
  decorative?: boolean;
  className?: string;
}

export function AppIcon({ name, size = 28, label, decorative, className = '' }: Props) {
  const hidden = decorative || !label;
  return (
    <span
      className={`inline-flex shrink-0 align-middle ${className}`}
      role={hidden ? undefined : 'img'}
      aria-label={hidden ? undefined : label}
      aria-hidden={hidden || undefined}
    >
      <Icon
        icon={ICONS[name]}
        width={size}
        height={size}
        aria-hidden="true"
        // Shown while loading and if the icon never arrives.
        fallback={
          <span
            className="inline-block rounded-md border-[1.5px] border-line bg-surface"
            style={{ width: size, height: size }}
          />
        }
      />
    </span>
  );
}
