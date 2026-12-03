/** Deterministic answer checking. The buddy never grades. */
import type { NumberActivity, Point, ReadingActivity, TraceActivity } from '../mock/activities';

export const checkReading = (activity: ReadingActivity, choice: number) =>
  choice === activity.answer;

export const checkNumber = (activity: NumberActivity, value: number) => value === activity.target;

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const length = (stroke: Point[]) =>
  stroke.slice(1).reduce((sum, p, i) => sum + distance(stroke[i], p), 0);

/** Evenly spaced points along a polyline, about `gap` grid units apart. */
export function resample(stroke: Point[], gap = 2): Point[] {
  const out: Point[] = stroke.slice(0, 1);
  stroke.slice(1).forEach((to, i) => {
    const from = stroke[i];
    const n = Math.max(1, Math.ceil(distance(from, to) / gap));
    for (let k = 1; k <= n; k++) {
      out.push([from[0] + ((to[0] - from[0]) * k) / n, from[1] + ((to[1] - from[1]) * k) / n]);
    }
  });
  return out;
}

/** How near ink must be to count, and the pass marks. Deliberately generous. */
const REACH = 10;
const MIN_COVERAGE = 0.7;
const MIN_SMOOTHNESS = 0.5;

/**
 * Mock handwriting score. Coverage is the share of the guide with ink nearby.
 * Smoothness drops when there is far more ink than the path needs (scribbling).
 */
export function scoreTrace(activity: TraceActivity, drawn: Point[][]) {
  const ink = drawn.flatMap((s) => resample(s));
  const guide = activity.strokes.flatMap((s) => resample(s));
  const covered = guide.filter((g) => ink.some((p) => distance(g, p) <= REACH)).length;
  const coverage = covered / guide.length;
  const needed = activity.strokes.reduce((sum, s) => sum + length(s), 0);
  const used = drawn.reduce((sum, s) => sum + length(s), 0);
  const smoothness = used ? Math.min(1, (needed * 1.5) / used) : 0;
  return {
    coverage,
    smoothness,
    pass: coverage >= MIN_COVERAGE && smoothness >= MIN_SMOOTHNESS,
  };
}
