/**
 * Practice tracks and their items. The tags are internal: they never appear in the interface.
 * Hints are written per game and never name the answer.
 */
import type { Band, ThemeBand } from '../lib/difficulty';
import type { IconName } from '../lib/icons';
import type { Lang } from '../lib/tts';

export type Tag = 'PHON' | 'ORTHO' | 'RAN' | 'DUAL';
export type Kind =
  | 'rhyme'
  | 'blend'
  | 'chop'
  | 'flash'
  | 'looks'
  | 'pattern'
  | 'namerow'
  | 'switchrow'
  | 'trail'
  | 'blendrace'
  | 'chunk';

export interface Option {
  text: string;
  icon?: IconName;
}

export interface PatternWord {
  parts: string[];
  /** Index of the part that holds the pattern. */
  at: number;
}

export interface SkillItem {
  id: string;
  tag: Tag;
  kind: Kind;
  language: Lang;
  difficulty: Band;
  /** "all": plain word games that suit any age. */
  themeBand: ThemeBand | 'all';
  prompt: string;
  options: Option[];
  answer: string;
  ttsText: string;
  hintLadder: string[];
  icon: IconName;
  /** Other spellings a speech recognizer may return for this line. */
  acceptedAlternates?: string[];
  /** Sounds or syllables (blend, chop). */
  sounds?: string[];
  /** Chop: the word without its first sound. */
  rest?: string;
  words?: PatternWord[];
  /** Naming rows, syllable paths and sentence parts. */
  row?: Option[];
}

export const TRACKS: Record<Tag, { icon: IconName; art: IconName; en: string; fil: string }> = {
  PHON: { icon: 'speaker', art: 'artSounds', en: 'Sound Lab', fil: 'Laro ng Tunog' },
  ORTHO: { icon: 'wall', art: 'artWords', en: 'Word Wall', fil: 'Dingding ng Salita' },
  RAN: { icon: 'speedy', art: 'artSpeed', en: 'Speedy Names', fil: 'Mabilis na Ngalan' },
  DUAL: { icon: 'puzzle', art: 'artMix', en: 'Sound and Speed', fil: 'Tunog at Bilis' },
};

export const GAMES: Record<Kind, { tag: Tag; en: string; fil: string }> = {
  rhyme: { tag: 'PHON', en: 'Rhyme Match', fil: 'Magkatugma' },
  blend: { tag: 'PHON', en: 'Sound Blender', fil: 'Pagsamahin ang Tunog' },
  chop: { tag: 'PHON', en: 'Sound Chop', fil: 'Hati ng Tunog' },
  flash: { tag: 'ORTHO', en: 'Flash and Find', fil: 'Silip at Hanap' },
  looks: { tag: 'ORTHO', en: 'Which Looks Right', fil: 'Alin ang Tama' },
  pattern: { tag: 'ORTHO', en: 'Pattern Hunt', fil: 'Hanap Padron' },
  namerow: { tag: 'RAN', en: 'Name the Row', fil: 'Pangalanan ang Hanay' },
  switchrow: { tag: 'RAN', en: 'Switch Row', fil: 'Salit-salit na Hanay' },
  trail: { tag: 'RAN', en: 'Syllable Trail', fil: 'Daan ng Pantig' },
  blendrace: { tag: 'DUAL', en: 'Blend then Race', fil: 'Buuin at Bigkasin' },
  chunk: { tag: 'DUAL', en: 'Chunk Reader', fil: 'Basa nang Pahati' },
};

const HINTS: Record<Kind, Record<Lang, string[]>> = {
  rhyme: {
    en: ['Listen to how each word ends.', 'Say both words slowly. Do the endings match?'],
    fil: [
      'Pakinggan ang dulo ng bawat salita.',
      'Bigkasin nang dahan-dahan. Magkapareho ba ang dulo?',
    ],
  },
  blend: {
    en: [
      'Say each sound, then say them closer together.',
      'Which picture starts like the first sound?',
    ],
    fil: [
      'Bigkasin ang bawat tunog, saka pagdikitin.',
      'Aling larawan ang kasimula ng unang tunog?',
    ],
  },
  chop: {
    en: ['Say the word very slowly.', 'Tap once each time your mouth makes a new sound.'],
    fil: ['Bigkasin nang napakabagal ang salita.', 'Pumalakpak sa bawat pantig na maririnig.'],
  },
  flash: {
    en: ['Picture the first letter you saw.', 'Look at the middle of each word.'],
    fil: ['Alalahanin ang unang letra.', 'Tingnan ang gitna ng bawat salita.'],
  },
  looks: {
    en: ['Which one have you seen in a book?', 'Check each letter from left to right.'],
    fil: ['Hatiin ang salita sa pantig.', 'Suriin ang bawat letra mula kaliwa.'],
  },
  pattern: {
    en: ['Say the pattern, then look for the same letters.', 'Check the end of the word too.'],
    fil: [
      'Bigkasin ang padron, saka hanapin ang parehong letra.',
      'Tingnan din ang dulo ng salita.',
    ],
  },
  namerow: { en: ['Take your time and keep going.'], fil: ['Dahan-dahan lang, tuloy lang.'] },
  switchrow: { en: ['Take your time and keep going.'], fil: ['Dahan-dahan lang, tuloy lang.'] },
  trail: {
    en: ['Say the lit syllable, then find its twin.', 'Look at the first letter.'],
    fil: ['Bigkasin ang maliwanag na pantig, saka hanapin.', 'Tingnan ang unang letra.'],
  },
  blendrace: {
    en: ['Say each sound, then say them together.', 'One step at a time.'],
    fil: ['Bigkasin ang bawat tunog, saka pagsamahin.', 'Isa-isang hakbang.'],
  },
  chunk: { en: ['Read one part at a time.'], fil: ['Basahin nang paisa-isang bahagi.'] },
};

const opt = (text: string, icon?: IconName): Option => ({ text, icon });
const LANGS: Lang[] = ['en', 'fil'];

function build(
  kind: Kind,
  language: Lang,
  index: number,
  data: Pick<SkillItem, 'prompt' | 'ttsText' | 'icon'> & Partial<SkillItem>,
): SkillItem {
  return {
    id: `${kind}-${language}-${index + 1}`,
    kind,
    tag: GAMES[kind].tag,
    language,
    // shortcut: lists run easier to harder; a reading specialist should set real difficulty.
    difficulty: 1,
    themeBand: 'all',
    options: [],
    answer: '',
    hintLadder: HINTS[kind][language],
    ...data,
  };
}

/** Puts the answer in a different slot from item to item. */
const mix = <T>(list: T[], by: number) => list.map((_, i) => list[(i + by) % list.length]);

type Card = [string, IconName];

// word, rhyme, other, other
const RHYMES: Record<Lang, [Card, Card, Card, Card][]> = {
  en: [
    [
      ['cat', 'cat'],
      ['hat', 'hat'],
      ['sun', 'sun'],
      ['bus', 'bus'],
    ],
    [
      ['dog', 'dog'],
      ['log', 'wood'],
      ['fish', 'fish'],
      ['bed', 'bed'],
    ],
    [
      ['bee', 'bee'],
      ['tree', 'tree'],
      ['pig', 'pig'],
      ['cup', 'cup'],
    ],
    [
      ['car', 'car'],
      ['star', 'xp'],
      ['egg', 'egg'],
      ['bell', 'bell'],
    ],
    [
      ['box', 'box'],
      ['fox', 'avatarFox'],
      ['key', 'key'],
      ['duck', 'duck'],
    ],
    [
      ['sock', 'sock'],
      ['clock', 'clock'],
      ['ring', 'ring'],
      ['goat', 'goat'],
    ],
  ],
  fil: [
    [
      ['bola', 'ball'],
      ['pola', 'cap'],
      ['isda', 'fish'],
      ['araw', 'sun'],
    ],
    [
      ['bahay', 'house'],
      ['saging', 'banana'],
      ['kulay', 'rainbow'],
      ['aso', 'dog'],
    ],
    [
      ['mata', 'eye'],
      ['bata', 'bear'],
      ['ahas', 'snake'],
      ['susi', 'key'],
    ],
    [
      ['buto', 'bone'],
      ['puto', 'bread'],
      ['daga', 'mouse'],
      ['puno', 'tree'],
    ],
  ],
};

// sounds, word, icon, two wrong cards
const BLENDS: Record<Lang, [string, Card, Card, Card][]> = {
  en: [
    ['c a t', ['cat', 'cat'], ['dog', 'dog'], ['sun', 'sun']],
    ['b u s', ['bus', 'bus'], ['bed', 'bed'], ['pig', 'pig']],
    ['s u n', ['sun', 'sun'], ['bee', 'bee'], ['car', 'car']],
    ['p i g', ['pig', 'pig'], ['egg', 'egg'], ['cup', 'cup']],
    ['b e d', ['bed', 'bed'], ['bus', 'bus'], ['hat', 'hat']],
    ['d o g', ['dog', 'dog'], ['duck', 'duck'], ['key', 'key']],
  ],
  fil: [
    ['ba ta', ['bata', 'bear'], ['bola', 'ball'], ['isda', 'fish']],
    ['bu ko', ['buko', 'tree'], ['buto', 'bone'], ['susi', 'key']],
    ['a so', ['aso', 'dog'], ['ahas', 'snake'], ['araw', 'sun']],
    ['sa ging', ['saging', 'banana'], ['susi', 'key'], ['bahay', 'house']],
  ],
};

// word, sounds, word without the first sound, icon
const CHOPS: Record<Lang, [string, string, string, IconName][]> = {
  en: [
    ['cat', 'c a t', 'at', 'cat'],
    ['bus', 'b u s', 'us', 'bus'],
    ['pig', 'p i g', 'ig', 'pig'],
    ['fox', 'f o k s', 'ox', 'avatarFox'],
    ['star', 's t ar', 'tar', 'xp'],
    ['train', 't r ai n', 'rain', 'train'],
  ],
  fil: [
    ['bata', 'ba ta', 'ta', 'bear'],
    ['saging', 'sa ging', 'ging', 'banana'],
    ['bahay', 'ba hay', 'hay', 'house'],
    ['kamatis', 'ka ma tis', 'matis', 'tomato'],
  ],
};

// target, two look-alikes
const FLASHES: Record<Lang, string[]> = {
  en: ['was saw wax', 'bed deb bad', 'form from foam', 'on no an', 'dog bog dig', 'left felt lift'],
  fil: ['bata baha data', 'sako saka soka', 'lobo bolo loob', 'mata tama mapa'],
};

// right spelling, two wrong ones
const SPELLINGS: Record<Lang, string[]> = {
  en: [
    'said sed sayd',
    'friend frend freind',
    'what wot waht',
    'come cum kome',
    'once wunce onse',
    'laugh laff lagh',
  ],
  fil: ['ngiti niti ngti', 'bundok bundoc bumdok', 'dyip diyp dyipp', 'tsinelas chinelas tsenilas'],
};

// pattern, three words split as before|pattern|after
const PATTERNS: Record<Lang, [string, string][]> = {
  en: [
    ['at', 'c|at| h|at|s fl|at|'],
    ['ee', 'tr|ee| s|ee|d b|ee|s'],
    ['sh', '|sh|ip fi|sh| |sh|ell'],
    ['ing', 'r|ing| s|ing|s k|ing|'],
    ['ou', 'cl|ou|d h|ou|se |ou|t'],
    ['ch', '|ch|in lun|ch| |ch|op'],
  ],
  fil: [
    ['ng', '|ng|iti bu|ng|a ila|ng|'],
    ['ba', '|ba|ta |ba|hay |ba|so'],
    ['an', 'ul|an| |an|ak dah|an|'],
    ['ay', 'bah|ay| kul|ay| tul|ay|'],
    ['um', 'k|um|ain t|um|akbo s|um|ayaw'],
    ['mag', '|mag|laro |mag|basa |mag|luto'],
  ],
};

const COLORS: Record<Lang, Option[]> = {
  en: [
    opt('red', 'red'),
    opt('blue', 'blue'),
    opt('green', 'green'),
    opt('yellow', 'yellow'),
    opt('purple', 'purple'),
  ],
  fil: [
    opt('pula', 'red'),
    opt('asul', 'blue'),
    opt('berde', 'green'),
    opt('dilaw', 'yellow'),
    opt('lila', 'purple'),
  ],
};
const THINGS: Record<Lang, Option[]> = {
  en: [
    opt('cat', 'cat'),
    opt('sun', 'sun'),
    opt('bus', 'bus'),
    opt('fish', 'fish'),
    opt('key', 'key'),
  ],
  fil: [
    opt('pusa', 'cat'),
    opt('araw', 'sun'),
    opt('bus', 'bus'),
    opt('isda', 'fish'),
    opt('susi', 'key'),
  ],
};
const words = (s: string) => s.split(' ').map((w) => opt(w));

const LETTERS = ['a s d m t', 'o p b k n', 'e r u l g', 'i h f w y'];
const ROWS: Record<Lang, Option[][]> = {
  en: [COLORS.en, THINGS.en, ...LETTERS.map(words)],
  fil: [COLORS.fil, THINGS.fil, ...LETTERS.slice(0, 2).map(words)],
};
/** Letters and colors take turns. */
const switchRow = (language: Lang, letters: string) =>
  letters
    .split(' ')
    .flatMap((l, i) => [opt(l), COLORS[language][i % 5]])
    .slice(0, 5);

const TRAILS: Record<Lang, string[]> = {
  en: ['ba ti mo', 'su pa ne', 'lo ki da', 'fe mu ta', 'ri so be', 'na po li'],
  fil: ['ba ta ko', 'sa li mo', 'bu ko na', 'ma ta pa'],
};

const SENTENCES: Record<Lang, string[]> = {
  en: [
    'The cat|sat on|the bed.',
    'A big dog|can run.',
    'The sun|is up|high.',
    'I see|a red|bus.',
    'The pig|has a|hat.',
    'My fish|can swim|fast.',
  ],
  fil: [
    'Ang bata|ay may|bola.',
    'Ang aso|ay tumakbo.',
    'Pula ang|saging ko?',
    'Nasa bahay|ang susi.',
  ],
};

function itemsFor(language: Lang): SkillItem[] {
  const t = (en: string, fil: string) => (language === 'fil' ? fil : en);

  const rhyme = RHYMES[language].map(([word, match, a, b], i) =>
    build('rhyme', language, i, {
      prompt: t(`What rhymes with ${word[0]}?`, `Alin ang katugma ng ${word[0]}?`),
      ttsText: word[0],
      icon: word[1],
      options: mix([match, a, b], i).map(([text, icon]) => opt(text, icon)),
      answer: match[0],
    }),
  );
  const blend = BLENDS[language].map(([sounds, word, a, b], i) =>
    build('blend', language, i, {
      prompt: t('Slide the sounds together.', 'Pagdikitin ang mga tunog.'),
      ttsText: sounds.split(' ').join('. '),
      icon: word[1],
      sounds: sounds.split(' '),
      options: mix([word, a, b], i).map(([text, icon]) => opt(text, icon)),
      answer: word[0],
    }),
  );
  const chop = CHOPS[language].map(([word, sounds, rest, icon], i) =>
    build('chop', language, i, {
      prompt: t(`One coin for each sound in ${word}.`, `Isang barya bawat pantig ng ${word}.`),
      ttsText: word,
      icon,
      sounds: sounds.split(' '),
      rest,
      answer: String(sounds.split(' ').length),
    }),
  );
  const choose = (kind: 'flash' | 'looks', list: string[]) =>
    list.map((line, i) => {
      const [right, ...others] = line.split(' ');
      return build(kind, language, i, {
        prompt:
          kind === 'flash'
            ? t('Find the word you saw.', 'Hanapin ang nakita mong salita.')
            : t('Which one looks right?', 'Alin ang tamang baybay?'),
        ttsText: right,
        icon: 'wall',
        options: mix([right, ...others], i).map((w) => opt(w)),
        answer: right,
      });
    });
  const pattern = PATTERNS[language].map(([sound, list], i) =>
    build('pattern', language, i, {
      prompt: t(`Find "${sound}" in each word.`, `Hanapin ang "${sound}" sa bawat salita.`),
      ttsText: sound,
      icon: 'wall',
      answer: sound,
      words: list.split(' ').map((w) => {
        const split = w.split('|');
        const parts = split.filter(Boolean);
        return { parts, at: parts.indexOf(split[1]) };
      }),
    }),
  );
  const warmUp = (kind: 'namerow' | 'switchrow', rows: Option[][]) =>
    rows.map((row, i) =>
      build(kind, language, i, {
        prompt: t('Warm-up: name each one.', 'Pampainit: pangalanan ang bawat isa.'),
        ttsText: row.map((o) => o.text).join(', '),
        icon: 'speedy',
        row,
      }),
    );
  const trail = TRAILS[language].map((line, i) => {
    const [a, b, c] = line.split(' ');
    return build('trail', language, i, {
      prompt: t('Warm-up: follow the trail.', 'Pampainit: sundan ang daan.'),
      ttsText: line,
      icon: 'speedy',
      options: [a, b, c].map((s) => opt(s)),
      row: [a, b, c, b, a, c].map((s) => opt(s)),
    });
  });
  // A short session: one sound step, one letter-pattern step, one speed step.
  const blendrace = blend.map((b, i) =>
    build('blendrace', language, i, {
      prompt: t('Blend, spot, then warm up.', 'Buuin, hanapin, saka magpainit.'),
      ttsText: b.ttsText,
      icon: b.icon,
      sounds: b.sounds,
      options: b.options,
      answer: b.answer,
      words: pattern[i % pattern.length].words,
      row: Array.from({ length: 4 }, (_, k) => opt(blend[(i + k) % blend.length].answer)),
    }),
  );
  const chunk = SENTENCES[language].map((s, i) =>
    build('chunk', language, i, {
      prompt: t('Read it in parts.', 'Basahin nang pahati.'),
      ttsText: s.replaceAll('|', ' '),
      icon: 'reading',
      row: s.split('|').map((p) => opt(p)),
    }),
  );

  return spread([
    ...rhyme,
    ...blend,
    ...chop,
    ...choose('flash', FLASHES[language]),
    ...choose('looks', SPELLINGS[language]),
    ...pattern,
    ...warmUp('namerow', ROWS[language]),
    ...warmUp(
      'switchrow',
      [...LETTERS, 'm t a s d', 'k n o p b']
        .slice(0, language === 'en' ? 6 : 4)
        .map((l) => switchRow(language, l)),
    ),
    ...trail,
    ...blendrace,
    ...chunk,
  ]);
}

/** Spreads each game's items over difficulty 1 to 6 in list order. */
function spread(items: SkillItem[]): SkillItem[] {
  return items.map((item) => {
    const same = items.filter((i) => i.kind === item.kind);
    const at = same.indexOf(item) / Math.max(1, same.length - 1);
    return { ...item, difficulty: (1 + Math.round(at * 5)) as Band };
  });
}

export const SKILL_ITEMS: SkillItem[] = LANGS.flatMap(itemsFor);

/** What "Hear it" says: the sentence on screen, nothing tacked on after it. */
export const spokenText = (i: SkillItem) => (i.kind === 'chunk' ? i.ttsText : i.prompt);

/** Games that cannot be played without hearing something that is not written. */
export const heardText = (i: SkillItem) =>
  i.kind === 'looks' || i.kind === 'blend' || i.kind === 'blendrace' ? i.ttsText : undefined;

export const findItem = (id: string) => SKILL_ITEMS.find((i) => i.id === id);

/** The unfinished item closest to the child's band, else the closest one. */
export function pickItem(kind: Kind, language: Lang, done: string[], band: Band): SkillItem {
  const pool = SKILL_ITEMS.filter((i) => i.kind === kind && i.language === language).sort(
    (a, b) => Math.abs(a.difficulty - band) - Math.abs(b.difficulty - band),
  );
  return pool.find((i) => !done.includes(i.id)) ?? pool[done.length % pool.length];
}
