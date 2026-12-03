/** Deterministic answer checking. The buddy never grades. */
import type { ReadingActivity } from '../mock/activities';

export const checkReading = (activity: ReadingActivity, choice: number) =>
  choice === activity.answer;
