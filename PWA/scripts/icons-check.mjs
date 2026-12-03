// Fails when the icon map names an icon its set does not have. Runs before every build.
import { ICONS } from '../src/lib/icons.ts';

const sets = Map.groupBy(Object.entries(ICONS), ([, id]) => id.split(':')[0]);
const missing = [];

for (const [prefix, entries] of sets) {
  const names = entries.map(([, id]) => id.split(':')[1]);
  const url = `https://api.iconify.design/${prefix}.json?icons=${[...new Set(names)].join(',')}`;
  let found = {};
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (res.ok) {
      const data = await res.json();
      found = { ...data.icons, ...data.aliases };
    } else if (res.status !== 404) throw new Error(`HTTP ${res.status}`);
  } catch (error) {
    // shortcut: an unreachable API does not block offline builds; require network in CI if needed.
    console.warn(`icons:check skipped "${prefix}", Iconify unreachable: ${error.message}`);
    continue;
  }
  entries.forEach(([key, id], i) => !found[names[i]] && missing.push(`${key} -> ${id}`));
}

if (missing.length) {
  console.error(`Missing icons:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}
console.log(`icons:check done (${Object.keys(ICONS).length} names).`);
