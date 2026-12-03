/** Plain-language practice ideas for grown-ups, from spelling attempts. No labels, no scores. */
import type { UnderlineLog } from '../store/useStore';
import { normalizeWord } from './check';

export function guardianTips(log: UnderlineLog[]) {
  const tips: { en: string; fil: string }[] = [];
  const mirrored = new Set<string>();
  for (const a of log.filter((x) => x.errorType === 'reversal')) {
    const typed = [...normalizeWord(a.typed)];
    [...normalizeWord(a.target)].forEach((c, i) => {
      if (typed[i] !== c) mirrored.add('bd'.includes(c) ? 'b, d' : 'p, q');
    });
  }
  for (const pair of mirrored) {
    const [a, b] = pair.split(', ');
    tips.push({
      en: `Letters to practice: ${a} and ${b}`,
      fil: `Mga letrang ensayuhin: ${a} at ${b}`,
    });
  }
  const has = (type: UnderlineLog['errorType']) =>
    log.filter((a) => a.errorType === type).length > 1;
  if (has('swap')) {
    tips.push({ en: 'Practice the order of letters', fil: 'Ensayuhin ang ayos ng mga letra' });
  }
  if (has('omission')) {
    tips.push({
      en: 'Say each sound while writing',
      fil: 'Bigkasin ang bawat tunog habang nagsusulat',
    });
  }
  return tips;
}
