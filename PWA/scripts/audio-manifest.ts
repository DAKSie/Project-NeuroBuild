// Writes the list of lines to record. Run with `pnpm audio:manifest`.
import { mkdir, writeFile } from 'node:fs/promises';
import { CLIPS } from '../src/mock/spoken.ts';

const folder = new URL('../tools/audio/', import.meta.url);
await mkdir(folder, { recursive: true });
await writeFile(new URL('manifest.json', folder), `${JSON.stringify(CLIPS, null, 2)}\n`);
const count = (lang: string) => CLIPS.filter((c) => c.lang === lang).length;
console.log(
  `tools/audio/manifest.json: ${CLIPS.length} clips (${count('fil')} fil, ${count('en')} en).`,
);
