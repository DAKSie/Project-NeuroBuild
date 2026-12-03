/** How a child's activity level moves, per skill. Deterministic. */
import type { Level } from './activityFont';

export interface SkillProgress {
  level: Level;
  /** Correct or persevering completions in a row. */
  run: number;
  /** First tries missed in a row. */
  slips: number;
  /** Hardest level this child has tried. */
  tried: Level;
}

export const START: SkillProgress = { level: 1, run: 0, slips: 0, tried: 1 };

const UP_AFTER = 3;
const DOWN_AFTER = 2;

export const stepDown = (level: Level, steps: number) => Math.max(1, level - steps) as Level;

interface Answer {
  correct: boolean;
  /** Came back to this activity after missing it: effort that counts. */
  retry: boolean;
  /** Answered after "Make it easier": neither raises nor lowers the level. */
  eased: boolean;
}

export function afterAnswer(p: SkillProgress, { correct, retry, eased }: Answer): SkillProgress {
  if (eased) return p;
  if (correct || retry) {
    const run = p.run + 1;
    return run >= UP_AFTER && p.level < 3
      ? { ...p, level: (p.level + 1) as Level, run: 0, slips: 0 }
      : { ...p, run, slips: 0 };
  }
  const slips = p.slips + 1;
  return slips >= DOWN_AFTER && p.level > 1
    ? { ...p, level: stepDown(p.level, 1), run: 0, slips: 0 }
    : { ...p, run: 0, slips };
}
