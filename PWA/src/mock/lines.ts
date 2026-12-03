/** Fixed things the buddy says. Plain data, so the audio tools can read it too. */
import type { Lang } from '../lib/tts';
import type { Tag } from './skills';

export const IDEAS: Record<'detective' | 'story', Record<Lang, string>> = {
  detective: {
    en: 'Shall we solve a word mystery?',
    fil: 'Lutasin natin ang misteryo ng salita?',
  },
  story: {
    en: 'I have a tiny story. Shall we read it together?',
    fil: 'May munting kuwento ako. Basahin natin?',
  },
};

export const PRACTICE: Record<Tag, Record<Lang, string>> = {
  PHON: { en: "Let's play with sounds today!", fil: 'Maglaro tayo ng mga tunog!' },
  ORTHO: { en: "Let's collect some words today!", fil: 'Mangolekta tayo ng mga salita!' },
  RAN: { en: "Let's do a naming warm-up!", fil: 'Magpainit tayo sa pagpapangalan!' },
  DUAL: { en: "Let's mix sounds and a warm-up!", fil: 'Paghaluin natin ang tunog at pampainit!' },
};

/** Underline Detective and shared-word hints never spell the word. */
export const HINTS: Record<'detective' | 'build', Record<Lang, string[]>> = {
  detective: {
    en: ['Listen to the whole sentence again.', 'Say the word slowly. How many beats do you hear?'],
    fil: ['Pakinggan ulit ang buong pangungusap.', 'Bigkasin nang dahan-dahan. Ilang pantig ito?'],
  },
  build: {
    en: [
      'Say the word slowly. Which sound comes next?',
      'Look at the picture and say its name again.',
    ],
    fil: [
      'Bigkasin nang dahan-dahan. Anong tunog ang kasunod?',
      'Tingnan ang larawan at sabihin ulit ang ngalan.',
    ],
  },
};

export const QUESTIONS: Record<'age' | 'grade', Record<Lang, string>> = {
  age: { en: 'How old are you?', fil: 'Ilang taon ka na?' },
  grade: { en: 'What grade are you in?', fil: 'Anong baitang ka na?' },
};
