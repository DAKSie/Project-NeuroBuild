// Builds the PWA icons from public/icon-source.svg. Runs before every build.
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const pub = new URL('../public/', import.meta.url);
const logo = new URL('logo.svg', pub);
const source = new URL('icon-source.svg', pub);
const BG = '#22201E';
const MARKER = 'gabai-placeholder';

if (!existsSync(logo)) {
  await writeFile(
    logo,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><!-- ${MARKER} --><path fill="#D6CEC0" d="M80 10Q86 54 130 60Q86 66 80 110Q74 66 30 60Q74 54 80 10Z"/></svg>\n`,
  );
  console.warn('TODO: public/logo.svg was missing. A placeholder was created: replace it.');
}

if (!existsSync(source)) {
  const inner = (await readFile(logo, 'utf8')).replace(/<\?xml[^>]*\?>/, '').trim();
  const nested = inner.replace('<svg', '<svg x="96" y="136" width="320" height="240"');
  await writeFile(
    source,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><!-- ${MARKER} --><rect width="512" height="512" fill="${BG}"/>${nested}</svg>\n`,
  );
}

const svg = await readFile(source);
if (svg.includes(MARKER)) {
  console.warn('TODO: public/icon-source.svg is a placeholder. Replace it with your real icon.');
}
await mkdir(new URL('icons/', pub), { recursive: true });
const png = (name, size) =>
  sharp(svg, { density: 300 })
    .resize(size, size, { fit: 'contain', background: BG })
    .flatten({ background: BG })
    .png()
    .toFile(fileURLToPath(new URL(`icons/${name}.png`, pub)));
await png('icon-192', 192);
await png('icon-512', 512);
// The art sits in the middle 63% of the source, inside the maskable safe zone.
await png('maskable-512', 512);
