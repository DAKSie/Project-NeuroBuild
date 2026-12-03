/** Deterministic answer checking. The buddy never grades. */
import type { ReadingActivity } from '../mock/activities';

export const checkReading = (activity: ReadingActivity, choice: number) =>
  choice === activity.answer;

export const normalizeWord = (text: string) =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');

export type ErrorType = 'swap' | 'omission' | 'addition' | 'reversal' | 'other';

export interface Mark {
  /** The typed letter, or an empty string where a letter is missing. */
  ch: string;
  same: boolean;
}

export interface Spelling {
  result: 'correct' | 'near' | 'miss';
  distance: number;
  errorType: ErrorType | null;
  marks: Mark[];
}

/** Edit distance where swapping two neighbours counts as one edit. */
function table(a: string[], b: string[]) {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d;
}

export const editDistance = (a: string, b: string) => table([...a], [...b])[a.length][b.length];

const MIRRORS = ['bd', 'db', 'pq', 'qp'];

export function checkSpelling(typed: string, target: string): Spelling {
  const a = [...normalizeWord(typed)];
  const b = [...normalizeWord(target)];
  const d = table(a, b);
  const distance = d[a.length][b.length];
  const marks: Mark[] = [];
  let swapped = false;
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    if (i && j && a[i - 1] === b[j - 1] && d[i][j] === d[i - 1][j - 1]) {
      marks.unshift({ ch: a[--i], same: true });
      j--;
    } else if (
      i > 1 &&
      j > 1 &&
      a[i - 1] === b[j - 2] &&
      a[i - 2] === b[j - 1] &&
      d[i][j] === d[i - 2][j - 2] + 1
    ) {
      swapped = true;
      marks.unshift({ ch: a[i - 2], same: false }, { ch: a[i - 1], same: false });
      i -= 2;
      j -= 2;
    } else if (i && j && d[i][j] === d[i - 1][j - 1] + 1) {
      marks.unshift({ ch: a[--i], same: false });
      j--;
    } else if (i && d[i][j] === d[i - 1][j] + 1) {
      marks.unshift({ ch: a[--i], same: false });
    } else {
      marks.unshift({ ch: '', same: false });
      j--;
    }
  }
  const mirrored =
    a.length === b.length &&
    distance > 0 &&
    a.every((c, k) => c === b[k] || MIRRORS.includes(c + b[k]));
  const errorType: ErrorType | null = !distance
    ? null
    : mirrored
      ? 'reversal'
      : swapped && distance === 1
        ? 'swap'
        : a.length < b.length
          ? 'omission'
          : a.length > b.length
            ? 'addition'
            : 'other';
  return {
    result: distance === 0 ? 'correct' : distance === 1 && a.length ? 'near' : 'miss',
    distance,
    errorType,
    marks,
  };
}

/** Lenient match for "Say it": the target anywhere in what was heard, give or take. */
export function soundsClose(heard: string, target: string) {
  const goal = normalizeWord(target);
  return [heard, ...heard.split(/\s+/)].some((part) => {
    const said = normalizeWord(part);
    const longest = Math.max(said.length, goal.length);
    return longest > 0 && 1 - editDistance(said, goal) / longest >= 0.6;
  });
}
