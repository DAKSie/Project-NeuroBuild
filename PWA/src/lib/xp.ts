export const XP = { correct: 15, effort: 5, newStyle: 3 } as const;
export const QUEST_MAX = 10;

/** XP rewards effort: a try that misses still earns something. */
export const xpForAnswer = (correct: boolean) => (correct ? XP.correct : XP.effort);
