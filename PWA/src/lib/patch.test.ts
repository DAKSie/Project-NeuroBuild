import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { getActivityFont } from './activityFont';
import { ICONS } from './icons';
import { afterAnswer, START } from './level';

test('level 1 is wide and large, level 2 plain, level 3 alternates by item', () => {
  expect(getActivityFont(1)).toMatchObject({ fontSize: '1.75rem' });
  expect(getActivityFont(1).letterSpacing).toContain('0.03em'); // 0.08em at the default spacing
  expect(getActivityFont(2)).toMatchObject({
    fontFamily: "'Inter', sans-serif",
    fontStyle: 'normal',
  });
  expect(getActivityFont(2).letterSpacing).toContain('-0.03em'); // 0.02em at the default spacing
  expect(getActivityFont(3, 0).fontStyle).toBe('italic');
  expect(getActivityFont(3, 1).fontFamily).toContain('Playpen');
});

test('three good completions move up, two first-try misses move down', () => {
  const hit = { correct: true, retry: false, eased: false };
  const miss = { correct: false, retry: false, eased: false };
  let p = START;
  for (const answer of [hit, hit, { ...miss, retry: true }]) p = afterAnswer(p, answer);
  expect(p.level).toBe(2);
  expect(afterAnswer({ ...p, run: 2 }, miss).run).toBe(0);
  expect(afterAnswer(afterAnswer(p, miss), miss).level).toBe(1);
  expect(afterAnswer({ ...p, run: 2 }, { ...hit, eased: true }).level).toBe(2);
});

const files = (path: string): string[] =>
  statSync(path).isDirectory()
    ? readdirSync(path).flatMap((name) => files(join(path, name)))
    : [path];

test('no source file contains an emoji', () => {
  const emoji = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{FE0F}\u{20E3}]/u;
  const sources = ['src', 'scripts', 'index.html', 'vite.config.ts', 'public']
    .flatMap(files)
    .filter((f) => /\.(tsx?|mjs|css|html|svg)$/.test(f));
  expect(sources.length).toBeGreaterThan(30);
  expect(sources.filter((f) => emoji.test(readFileSync(f, 'utf8')))).toEqual([]);
});

test('no removed features and no old color tokens in source', () => {
  // Spelled in pieces so this file does not match itself.
  const gone = new RegExp(
    ['tra' + 'ce', 'number[ -]?li' + 'ne', 'hand' + 'writing'].join('|'),
    'i',
  );
  const colors = new RegExp(
    [
      '--(gre' + 'en|re' + 'd|pi' + 'nk)',
      'bg-(gre' + 'en|re' + 'd|pi' + 'nk)-',
      '#4f8a' + '5b',
      '#c768' + '3f',
    ].join('|'),
    'i',
  );
  const sources = ['src', 'scripts', 'index.html', 'vite.config.ts', 'public']
    .flatMap(files)
    .filter((f) => /\.(tsx?|mjs|css|html|svg)$/.test(f));
  expect(sources.filter((f) => gone.test(readFileSync(f, 'utf8')))).toEqual([]);
  expect(sources.filter((f) => colors.test(readFileSync(f, 'utf8')))).toEqual([]);
});

test('token pairs keep text readable', () => {
  const css = readFileSync('src/styles/tokens.css', 'utf8');
  const token = (name: string) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))?.[1] ?? '';
  const light = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: string, b: string) => {
    const [hi, lo] = [light(token(a)), light(token(b))].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const tints = ['bg', 'surface', 'sounds-tint', 'words-tint', 'speed-tint', 'mix-tint'];
  for (const back of tints) {
    expect(ratio('text', back)).toBeGreaterThanOrEqual(4.5);
    expect(ratio('text-2', back)).toBeGreaterThanOrEqual(4.5);
  }
  expect(ratio('bg', 'text')).toBeGreaterThanOrEqual(4.5);
  // Solid accents: large headings, borders and fills only.
  for (const solid of ['success', 'retry', 'team', 'sounds', 'words', 'speed', 'mix']) {
    expect(ratio(solid, 'bg')).toBeGreaterThanOrEqual(3);
  }
});

test('every icon is a prefix:name from one of the two sets', () => {
  for (const value of Object.values(ICONS)) {
    expect(value).toMatch(/^(ph|fluent-emoji-flat):[a-z0-9-]+$/);
  }
});
