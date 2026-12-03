/** Which items a child gets. Pure functions: no AI decides this. */
export const GRADES = ['kinder', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'unsure'] as const;
export type Grade = (typeof GRADES)[number];
export const AGES = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14] as const;

export type Band = 1 | 2 | 3 | 4 | 5 | 6;
/** What a child's art, topics and sentences should feel like. Separate from difficulty. */
export type ThemeBand = 'young' | 'middle' | 'older';

const BY_GRADE: Record<Exclude<Grade, 'unsure'>, Band> = {
  kinder: 1,
  g1: 1,
  g2: 2,
  g3: 2,
  g4: 3,
  g5: 4,
  g6: 4,
  g7: 5,
  g8: 6,
};

const clamp = (n: number) => Math.min(6, Math.max(1, n)) as Band;

export function getDifficultyBand(grade: Grade, age: number): Band {
  if (grade !== 'unsure') return BY_GRADE[grade];
  if (age <= 6) return 1;
  if (age <= 8) return 2;
  if (age === 9) return 3;
  if (age <= 11) return 4;
  return age === 12 ? 5 : 6;
}

export const getThemeBand = (age: number): ThemeBand =>
  age <= 8 ? 'young' : age <= 11 ? 'middle' : 'older';

/** How far one track has moved from the child's starting band. */
export interface TrackProgress {
  shift: number;
  run: number;
  misses: number;
}

export const STEADY: TrackProgress = { shift: 0, run: 0, misses: 0 };

export const bandFor = (base: Band, p: TrackProgress) => clamp(base + p.shift);

export type Outcome = 'success' | 'hardMiss' | 'other';

/** Up one after 3 successes in a row, down one after 2 hard misses. Never more than one step. */
export function afterTry(base: Band, p: TrackProgress, outcome: Outcome): TrackProgress {
  const move = (by: number) => ({ shift: clamp(bandFor(base, p) + by) - base, run: 0, misses: 0 });
  if (outcome === 'success') {
    return p.run + 1 >= 3 ? move(1) : { ...p, run: p.run + 1, misses: 0 };
  }
  if (outcome === 'hardMiss') {
    return p.misses + 1 >= 2 ? move(-1) : { ...p, run: 0, misses: p.misses + 1 };
  }
  return { ...p, run: 0 };
}
