/** Dates are local calendar days as YYYY-MM-DD. */
export interface StreakState {
  streak: number;
  lastPlayedDate: string | null;
  freezeDaysLeft: number;
  playedDates: string[];
  frozenDates: string[];
}

const pad = (n: number) => String(n).padStart(2, '0');
export const toDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const parse = (day: string) => new Date(`${day}T00:00:00Z`);
export const addDays = (day: string, n: number) => {
  const d = parse(day);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const daysBetween = (a: string, b: string) =>
  Math.round((parse(b).getTime() - parse(a).getTime()) / 86_400_000);

/** The Monday that starts the week containing `day`. */
export const weekStart = (day: string) => addDays(day, -((parse(day).getUTCDay() + 6) % 7));

export function recordPlay(state: StreakState, today: string): StreakState {
  const last = state.lastPlayedDate;
  const gap = last ? daysBetween(last, today) : Infinity;
  if (gap <= 0) return state;

  // One freeze day per week: it refills when a new week starts.
  let freezeDaysLeft = last && weekStart(last) !== weekStart(today) ? 1 : state.freezeDaysLeft;
  const frozenDates = [...state.frozenDates];
  let streak = 1;
  if (gap === 1) streak = state.streak + 1;
  else if (gap === 2 && freezeDaysLeft > 0) {
    streak = state.streak + 1;
    freezeDaysLeft -= 1;
    frozenDates.push(addDays(today, -1));
  }
  return {
    streak,
    lastPlayedDate: today,
    freezeDaysLeft,
    frozenDates: frozenDates.slice(-30),
    playedDates: [...state.playedDates, today].slice(-60),
  };
}
