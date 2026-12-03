/**
 * Underline Detective sentences. One word in each is marked with *stars*.
 * Eight per difficulty band and language, with themes taking turns: young, middle, older.
 */
import type { Band, ThemeBand } from '../lib/difficulty';
import type { Lang } from '../lib/tts';

export interface Sentence {
  id: string;
  tag: 'ORTHO';
  language: Lang;
  difficulty: Band;
  themeBand: ThemeBand;
  sentence: string;
  before: string;
  target: string;
  after: string;
}

const THEMES: ThemeBand[] = ['young', 'middle', 'older'];

const EN: string[][] = [
  [
    'My *cat* can nap.',
    'We ride the *bus*.',
    'My *bag* is black.',
    'The *sun* is hot.',
    'I can *run* fast.',
    'The *map* is old.',
    'A *pig* sat down.',
    'Pass me the *cup*.',
  ],
  [
    'The *frog* can jump.',
    'I got a new *bike*.',
    'This *song* is great.',
    'My *kite* flies high.',
    'We play a fun *game*.',
    'The *team* won today.',
    'The *duck* likes rain.',
    'We plant a *tree*.',
  ],
  [
    'The *rabbit* eats grass.',
    'Our *garden* has flowers.',
    'I fixed the *pencil* case.',
    'The *puppy* is sleepy.',
    'We visit the *market*.',
    'She plays the *guitar* well.',
    'A *yellow* balloon floats.',
    'The *doctor* was kind.',
  ],
  [
    'The *butterfly* landed softly.',
    'Our class made a *volcano*.',
    'The *library* closes late.',
    'My *blanket* feels warm.',
    'We watched the *rainbow* fade.',
    'I practiced *basketball* after school.',
    'The *elephant* sprayed water.',
    'The *compass* points north.',
  ],
  [
    'The *dinosaur* bones were enormous.',
    'We built a *telescope* together.',
    'The *schedule* changed this morning.',
    'A *caterpillar* hid under leaves.',
    'The *mountain* trail was steep.',
    'My *project* needs more research.',
    'The *princess* opened the window.',
    'That *experiment* surprised everyone.',
  ],
  [
    'The *adventure* began at sunrise.',
    'We measured the *temperature* carefully.',
    'Good *communication* helps a team.',
    'The *astronaut* floated gently.',
    'Our *neighborhood* planted new trees.',
    'She took *responsibility* for the plan.',
    'The *magician* performed beautifully.',
    'The *environment* needs our care.',
  ],
];

const FIL: string[][] = [
  [
    'Ang *aso* ay mabait.',
    'May *bola* ako.',
    'Bago ang *bag* ko.',
    'Pula ang *lobo*.',
    'May *isda* sa ilog.',
    'Luma ang *mapa*.',
    'Natulog ang *pusa*.',
    'Puno ang *baso*.',
  ],
  [
    'Mataas ang *puno*.',
    'Mabilis ang *bisikleta* ko.',
    'Maganda ang *awit* na ito.',
    'Lumipad ang *ibon*.',
    'Masaya ang *laro* namin.',
    'Nanalo ang *koponan* namin.',
    'Mainit ang *sopas*.',
    'Nagtanim kami ng *gulay*.',
  ],
  [
    'Kumain ng damo ang *kambing*.',
    'May *bulaklak* sa hardin.',
    'Nawala ang *lapis* ko.',
    'Inaantok ang *tuta*.',
    'Pumunta kami sa *palengke*.',
    'Mahusay siya sa *gitara*.',
    'Dilaw ang *payong* niya.',
    'Mabait ang *doktor*.',
  ],
  [
    'Dumapo ang *paruparo* sa dahon.',
    'Gumawa kami ng *bulkan* sa klase.',
    'Tahimik sa loob ng *aklatan*.',
    'Malambot ang aking *kumot*.',
    'Nakita namin ang *bahaghari* kanina.',
    'Nag-ensayo ako sa *palaruan* kahapon.',
    'Nagbuga ng tubig ang *elepante*.',
    'Tinuturo ng *kompas* ang hilaga.',
  ],
  [
    'Napakalaki ng *kalansay* sa museo.',
    'Tumingin kami sa *teleskopyo* kagabi.',
    'Nagbago ang *iskedyul* ngayong umaga.',
    'Nagtago ang *uod* sa ilalim ng dahon.',
    'Matarik ang daan sa *kabundukan*.',
    'Kailangan ng *pananaliksik* ang proyekto.',
    'Binuksan ng *prinsesa* ang bintana.',
    'Nagulat kami sa *eksperimento* niya.',
  ],
  [
    'Nagsimula ang *pakikipagsapalaran* sa umaga.',
    'Maingat naming sinukat ang *temperatura*.',
    'Mahalaga sa tropa ang *komunikasyon*.',
    'Marahang lumutang ang *astronota*.',
    'Nagtanim ng puno ang aming *pamayanan*.',
    'Tinanggap niya ang *pananagutan* sa plano.',
    'Napakahusay ng palabas ng *salamangkero*.',
    'Kailangan ng *kalikasan* ang ating alaga.',
  ],
];

const build = (language: Lang, bands: string[][]): Sentence[] =>
  bands.flatMap((lines, b) =>
    lines.map((line, i) => {
      const [before, target, after] = line.split('*');
      return {
        id: `under-${language}-${b + 1}-${i + 1}`,
        tag: 'ORTHO' as const,
        language,
        difficulty: (b + 1) as Band,
        themeBand: THEMES[i % THEMES.length],
        sentence: line.replaceAll('*', ''),
        before,
        target,
        after,
      };
    }),
  );

export const SENTENCES: Sentence[] = [...build('en', EN), ...build('fil', FIL)];

export const findSentence = (id: string) => SENTENCES.find((s) => s.id === id);

/** At the child's band: age-fitting themes first, unfinished first. */
export function pickSentence(
  language: Lang,
  band: Band,
  theme: ThemeBand,
  done: string[],
): Sentence {
  const pool = SENTENCES.filter((s) => s.language === language && s.difficulty === band).sort(
    (a, b) => Number(b.themeBand === theme) - Number(a.themeBand === theme),
  );
  return pool.find((s) => !done.includes(s.id)) ?? pool[done.length % pool.length];
}

/** Shared words that two players build together. */
export const BUILD_WORDS = {
  en: [
    { id: 'word-en-1', word: 'fish', icon: 'fish' },
    { id: 'word-en-2', word: 'tree', icon: 'tree' },
    { id: 'word-en-3', word: 'house', icon: 'house' },
    { id: 'word-en-4', word: 'duck', icon: 'duck' },
  ],
  fil: [
    { id: 'word-fil-1', word: 'bahay', icon: 'house' },
    { id: 'word-fil-2', word: 'isda', icon: 'fish' },
    { id: 'word-fil-3', word: 'saging', icon: 'banana' },
    { id: 'word-fil-4', word: 'puno', icon: 'tree' },
  ],
} as const;
