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

test('every icon is a prefix:name from one of the two sets', () => {
  for (const value of Object.values(ICONS)) {
    expect(value).toMatch(/^(ph|fluent-emoji-flat):[a-z0-9-]+$/);
  }
});
