import type { IconName } from '../lib/icons';
import type { Lang } from '../lib/tts';

export type Skill = 'reading' | 'number' | 'handwriting';
export type Point = [number, number];

export interface ReadingActivity {
  id: string;
  skill: 'reading';
  language: Lang;
  story: string;
  question: string;
  options: [string, string, string];
  answer: number;
  /** Socratic questions, from broad to specific. They never contain the answer. */
  hints: [string, string, string];
}

export interface NumberActivity {
  id: string;
  skill: 'number';
  target: number;
}

export interface TraceActivity {
  id: string;
  skill: 'handwriting';
  letter: string;
  /** Guide path on a 100 x 100 grid. */
  strokes: Point[][];
}

export type Activity = ReadingActivity | NumberActivity | TraceActivity;

const reading = (
  id: string,
  language: Lang,
  story: string,
  question: string,
  options: ReadingActivity['options'],
  answer: number,
  hints: ReadingActivity['hints'],
): ReadingActivity => ({ id, skill: 'reading', language, story, question, options, answer, hints });

export const READING: ReadingActivity[] = [
  reading(
    'read-en-1',
    'en',
    'Mina has a red kite. The wind lifts it up high.',
    'What color is the kite?',
    ['Red', 'Green', 'Blue'],
    0,
    [
      'Which part of the story talks about the kite?',
      'Can you read the first sentence again?',
      'What word comes just before “kite”?',
    ],
  ),
  reading(
    'read-en-2',
    'en',
    'Ben sees a frog by the pond. The frog can jump far.',
    'Where is the frog?',
    ['In a bed', 'By the pond', 'On a bus'],
    1,
    [
      'What did Ben see?',
      'Can you find the word “by” in the story?',
      'Which words come after “a frog by”?',
    ],
  ),
  reading(
    'read-en-3',
    'en',
    'Lola bakes a sweet cake. She shares it with her friends.',
    'What does Lola bake?',
    ['A fish', 'A hat', 'A cake'],
    2,
    [
      'What is Lola doing in the story?',
      'Can you read the sentence that has “bakes”?',
      'Which food word comes after “sweet”?',
    ],
  ),
  reading(
    'read-en-4',
    'en',
    'Sam has a small dog. The dog likes to nap in the sun.',
    'What does the dog like to do?',
    ['Nap', 'Swim', 'Sing'],
    0,
    [
      'Who in the story is resting?',
      'Can you find the words “likes to”?',
      'What action comes right after “likes to”?',
    ],
  ),
  reading(
    'read-fil-1',
    'fil',
    'May pulang lobo si Ana. Lumipad ito sa langit.',
    'Ano ang kulay ng lobo?',
    ['Pula', 'Berde', 'Asul'],
    0,
    [
      'Aling bahagi ng kuwento ang tungkol sa lobo?',
      'Puwede mo bang basahin ulit ang unang pangungusap?',
      'Anong salita ang nasa unahan ng “lobo”?',
    ],
  ),
  reading(
    'read-fil-2',
    'fil',
    'Si Ben ay may aso. Naglalaro sila sa bakuran.',
    'Saan sila naglalaro?',
    ['Sa kusina', 'Sa bakuran', 'Sa dagat'],
    1,
    [
      'Ano ang ginagawa ni Ben at ng aso?',
      'Hanapin ang salitang “Naglalaro”. Ano ang kasunod?',
      'Anong lugar ang nasa dulo ng kuwento?',
    ],
  ),
  reading(
    'read-fil-3',
    'fil',
    'Nagluto si Nanay ng mainit na sopas. Masarap ito.',
    'Ano ang niluto ni Nanay?',
    ['Tinapay', 'Isda', 'Sopas'],
    2,
    [
      'Sino ang nagluto sa kuwento?',
      'Basahin ulit ang pangungusap na may “Nagluto”.',
      'Anong pagkain ang kasunod ng “mainit na”?',
    ],
  ),
];

export const NUMBERS: NumberActivity[] = [7, 3, 9, 5, 2].map((target, i) => ({
  id: `num-${i + 1}`,
  skill: 'number',
  target,
}));

const trace = (letter: string, strokes: Point[][]): TraceActivity => ({
  id: `trace-${letter.toLowerCase()}`,
  skill: 'handwriting',
  letter,
  strokes,
});

export const TRACES: TraceActivity[] = [
  trace('L', [
    [
      [35, 15],
      [35, 82],
      [70, 82],
    ],
  ]),
  trace('T', [
    [
      [25, 18],
      [75, 18],
    ],
    [
      [50, 18],
      [50, 84],
    ],
  ]),
  trace('V', [
    [
      [25, 18],
      [50, 82],
      [75, 18],
    ],
  ]),
  trace('C', [
    [
      [72, 26],
      [60, 17],
      [44, 17],
      [30, 28],
      [25, 45],
      [27, 62],
      [37, 76],
      [52, 83],
      [66, 80],
      [74, 72],
    ],
  ]),
];

export const ACTIVITIES: Activity[] = [...READING, ...NUMBERS, ...TRACES];

export const findActivity = (id: string) => ACTIVITIES.find((a) => a.id === id);

/** First unfinished activity of a skill, never the one just played. */
export function pickActivity(
  skill: Skill,
  language: Lang,
  completed: string[],
  lastId?: string,
): Activity {
  const pool = ACTIVITIES.filter(
    (a) => a.skill === skill && (a.skill !== 'reading' || a.language === language),
  );
  const others = pool.filter((a) => a.id !== lastId);
  return others.find((a) => !completed.includes(a.id)) ?? others[0] ?? pool[0];
}

export const SKILLS: Record<Skill, { icon: IconName; path: string; en: string; fil: string }> = {
  reading: { icon: 'reading', path: '/play/reading', en: 'Reading', fil: 'Pagbasa' },
  number: { icon: 'numbers', path: '/play/number-line', en: 'Number sense', fil: 'Mga numero' },
  handwriting: {
    icon: 'handwriting',
    path: '/play/handwriting',
    en: 'Handwriting',
    fil: 'Pagsulat',
  },
};
