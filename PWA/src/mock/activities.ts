import type { IconName } from '../lib/icons';
import type { Lang } from '../lib/tts';

import type { Band, ThemeBand } from '../lib/difficulty';

export type Skill = 'reading';

export interface ReadingActivity {
  id: string;
  skill: 'reading';
  language: Lang;
  story: string;
  question: string;
  options: [string, string, string];
  answer: number;
  difficulty: Band;
  themeBand: ThemeBand;
  /** Socratic questions, from broad to specific. They never contain the answer. */
  hints: [string, string, string];
}

const reading = (
  id: string,
  language: Lang,
  story: string,
  question: string,
  options: ReadingActivity['options'],
  answer: number,
  hints: ReadingActivity['hints'],
): ReadingActivity => ({
  id,
  skill: 'reading',
  language,
  story,
  question,
  options,
  answer,
  hints,
  difficulty: 2,
  themeBand: 'young',
});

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

export const findActivity = (id: string) => READING.find((a) => a.id === id);

/** First unfinished story, never the one just played. */
export function pickActivity(
  language: Lang,
  completed: string[],
  lastId?: string,
): ReadingActivity {
  const pool = READING.filter((a) => a.language === language);
  const others = pool.filter((a) => a.id !== lastId);
  return others.find((a) => !completed.includes(a.id)) ?? others[0] ?? pool[0];
}

export const SKILLS: Record<Skill, { icon: IconName; path: string; en: string; fil: string }> = {
  reading: { icon: 'reading', path: '/play/reading', en: 'Story time', fil: 'Kuwentuhan' },
};
