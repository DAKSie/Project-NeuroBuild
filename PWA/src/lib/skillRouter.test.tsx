import { readdirSync, readFileSync } from 'node:fs';
import { cleanup, render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { ActivityText } from '../components/ActivityText';
import { GAMES, SKILL_ITEMS, TRACKS, type Kind, type Tag } from '../mock/skills';
import { FRESH, isSpeed, nextGame, plan, type Mastery, type SkillLog } from './skillRouter';

const weak: Mastery = { hits: 3, misses: 4, ms: 0, seen: 3 };
const mastery = (...tags: Tag[]) =>
  Object.fromEntries(
    (['PHON', 'ORTHO', 'RAN', 'DUAL'] as const).map((t) => [t, tags.includes(t) ? weak : FRESH]),
  ) as Record<Tag, Mastery>;
const entry = (kind: Kind, correct = true): SkillLog => ({
  tag: GAMES[kind].tag,
  kind,
  activityId: kind,
  correct,
  responseTimeMs: 1000,
  hintsUsed: 0,
  level: 1,
  day: '2026-01-01',
});

test('the four routing cases', () => {
  expect(plan(mastery('PHON'))).toEqual(['PHON']);
  expect(plan(mastery('RAN'))).toEqual(['RAN', 'ORTHO']);
  expect(plan(mastery('ORTHO'))).toEqual(['ORTHO']);
  expect(plan(mastery('PHON', 'RAN'))).toEqual(['DUAL', 'PHON', 'DUAL', 'RAN']);
});

test('a new child gets sounds first, then speedy names', () => {
  expect(GAMES[nextGame([])].tag).toBe('PHON');
  expect(GAMES[nextGame([entry('rhyme')])].tag).toBe('RAN');
});

test('never the same game twice, never more than two speed games in a row', () => {
  for (const misses of [[], ['PHON', 'RAN'], ['RAN'], ['PHON'], ['ORTHO']]) {
    const log: SkillLog[] = [];
    for (let i = 0; i < 40; i++) {
      const kind = nextGame(log);
      log.push(entry(kind, !misses.includes(GAMES[kind].tag)));
    }
    log.forEach((a, i) => {
      expect(a.kind).not.toBe(log[i - 1]?.kind);
      if (i >= 2) expect([a, log[i - 1], log[i - 2]].every((x) => isSpeed(x.kind))).toBe(false);
    });
  }
});

test('enough items per game, and no hint names the answer', () => {
  for (const kind of Object.keys(GAMES)) {
    const of = (l: string) => SKILL_ITEMS.filter((i) => i.kind === kind && i.language === l);
    expect(of('en').length).toBeGreaterThanOrEqual(6);
    expect(of('fil').length).toBeGreaterThanOrEqual(4);
  }
  for (const item of SKILL_ITEMS.filter((i) => i.answer.length > 2)) {
    for (const hint of item.hintLadder) {
      expect(hint.toLowerCase().split(/\W+/)).not.toContain(item.answer);
    }
  }
});

test('no label words in any UI text', () => {
  const banned =
    /dyslexia|dyscalculia|dysgraphia|phonological|orthographic|surface|rapid naming|double deficit/i;
  const shown = SKILL_ITEMS.flatMap((i) => [
    i.prompt,
    i.ttsText,
    ...i.hintLadder,
    ...i.options.map((o) => o.text),
  ]).concat(Object.values({ ...TRACKS, ...GAMES }).flatMap((x) => [x.en, x.fil]));
  // Interface copy is written as t('English', 'Filipino'). Class names are not copy.
  for (const dir of ['src/screens', 'src/components', 'src/app']) {
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.tsx'))) {
      const source = readFileSync(`${dir}/${file}`, 'utf8');
      const copy = source.matchAll(/\bt\(\s*(['"`])((?:(?!\1).)*)\1,\s*(['"`])((?:(?!\3).)*)\3/g);
      for (const m of copy) shown.push(m[2], m[4]);
    }
  }
  expect(shown.filter((s) => banned.test(s))).toEqual([]);
});

test('short activity text is centered, long passages are not', () => {
  const align = (text: string) => {
    const { container } = render(<ActivityText text={text} level={1} />);
    const value = container.querySelector<HTMLElement>('[data-activity-text]')?.style.textAlign;
    cleanup();
    return value;
  };
  expect(align('cat')).toBe('center');
  for (const item of SKILL_ITEMS) expect(align(item.prompt)).toBe('center');
  expect(align('Mina has a red kite. The wind lifts it up high above the hill.')).toBe('left');
});
