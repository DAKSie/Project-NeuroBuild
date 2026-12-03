/** Fonts for activity text only. The rest of the app uses one UI font. */
import type { CSSProperties } from 'react';

export type Level = 1 | 2 | 3;

/** What the child sees. Font names never appear in the interface. */
export const LEVEL_NAMES: Record<Level, [en: string, fil: string]> = {
  1: ['Starter', 'Panimula'],
  2: ['Growing', 'Lumalago'],
  3: ['Flexible', 'Malaya'],
};

// The comfort menu's letter spacing (default 0.05em) shifts each level's own spacing.
const spacing = (em: number) =>
  `max(0em, calc(var(--letter-spacing) + ${(em - 0.05).toFixed(2)}em))`;

const INTER = "'Inter', sans-serif";

/** `item` is the activity's position in its list: level 3 alternates styles by item. */
export function getActivityFont(level: Level, item = 0): CSSProperties {
  const base: CSSProperties = { fontWeight: 400, fontStyle: 'normal', fontSize: '1.5rem' };
  if (level === 1) {
    return {
      ...base,
      fontFamily: "'OpenDyslexic', sans-serif",
      letterSpacing: spacing(0.08),
      fontSize: '1.75rem',
    };
  }
  const flexible = { ...base, letterSpacing: spacing(0.02) };
  if (level === 2) return { ...flexible, fontFamily: INTER };
  return item % 2 === 0
    ? { ...flexible, fontFamily: INTER, fontStyle: 'italic' }
    : { ...flexible, fontFamily: "'Playpen Sans', cursive" };
}
