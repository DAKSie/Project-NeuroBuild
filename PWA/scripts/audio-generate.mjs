// Records every item with Azure Speech, at build time only. See docs/VOICE.md.
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { READING } from '../src/mock/activities.ts';
import { SKILL_ITEMS, heardText, spokenText } from '../src/mock/skills.ts';
import { SENTENCES } from '../src/mock/underline.ts';

const { AZURE_TTS_KEY: key, AZURE_TTS_REGION: region } = process.env;
const VOICES = {
  en: ['en-PH', process.env.TTS_VOICE_EN ?? 'en-PH-RosaNeural'],
  fil: ['fil-PH', process.env.TTS_VOICE_FIL ?? 'fil-PH-BlessicaNeural'],
};

if (!key || !region) {
  console.log(`No audio generated. To record the items:
  1. Create an Azure Speech resource.
  2. Set AZURE_TTS_KEY and AZURE_TTS_REGION in your shell (never commit them).
  3. Optionally set TTS_VOICE_FIL and TTS_VOICE_EN.
  4. Run: pnpm audio:generate
Details are in docs/VOICE.md.`);
  process.exit(0);
}

const escape = (s) => s.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]);

const jobs = [
  ...READING.map((a) => ({ id: a.id, lang: a.language, ssml: escape(`${a.story} ${a.question}`) })),
  ...SKILL_ITEMS.map((i) => ({ id: i.id, lang: i.language, ssml: escape(spokenText(i)) })),
  ...SKILL_ITEMS.filter(heardText).map((i) => ({
    id: `${i.id}-heard`,
    lang: i.language,
    ssml: escape(heardText(i)),
  })),
  ...SENTENCES.flatMap((s) => [
    { id: s.id, lang: s.language, ssml: escape(s.sentence) },
    { id: `${s.id}-slow`, lang: s.language, ssml: escape(s.target) },
  ]),
];

const root = new URL('../public/audio/', import.meta.url);
for (const { id, lang, ssml } of jobs) {
  const dir = new URL(`${lang}/`, root);
  const file = new URL(`${id}.mp3`, dir);
  if (existsSync(file)) continue;
  await mkdir(dir, { recursive: true });
  const [locale, voice] = VOICES[lang];
  const rate = id.endsWith('-slow') ? '-35%' : '-10%';
  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'audio-generate',
    },
    body: `<speak version="1.0" xml:lang="${locale}"><voice name="${voice}"><prosody rate="${rate}">${ssml}</prosody></voice></speak>`,
  });
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status} ${await res.text()}`);
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
}

console.log('Audio ready. Run pnpm build to include it.');
