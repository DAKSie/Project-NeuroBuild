import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { GAME_SCREENS } from '../components/games';
import { ProgressBar } from '../components/ProgressBar';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { pickItem, type Kind, type Tag } from '../mock/skills';
import { trackBand, useStore } from '../store/useStore';

const PLAN: Kind[] = ['rhyme', 'looks', 'namerow', 'blend', 'flash', 'chunk'];

/** Sound and word results nudge the start by one step. Warm-ups tap along at any pace. */
export function shiftsFrom(results: { tag: Tag; ok: boolean }[]) {
  const shifts: Partial<Record<Tag, number>> = {};
  for (const tag of ['PHON', 'ORTHO'] as const) {
    const mine = results.filter((r) => r.tag === tag);
    if (!mine.length) continue;
    if (mine.every((r) => r.ok)) shifts[tag] = 1;
    else if (mine.every((r) => !r.ok)) shifts[tag] = -1;
  }
  return shifts;
}

export function WarmUp() {
  const t = useT();
  const navigate = useNavigate();
  const language = useStore((s) => s.language);
  const [results, setResults] = useState<{ tag: Tag; ok: boolean }[]>([]);
  const [items] = useState(() =>
    PLAN.map((kind) => {
      const s = useStore.getState();
      const tag = kind === 'rhyme' || kind === 'blend' ? 'PHON' : 'ORTHO';
      return pickItem(kind, s.language, [], trackBand(s, tag));
    }),
  );
  const item = items[results.length];
  const Game = GAME_SCREENS[item.kind];

  const leave = (all: typeof results) => {
    useStore.getState().shiftTracks(shiftsFrom(all));
    navigate('/home', { replace: true });
  };

  return (
    <>
      <TopBar title={t('Quick warm-up', 'Mabilis na pampainit')} />
      <ProgressBar value={results.length} max={items.length} label={t('Warm-up', 'Pampainit')} />
      <div className="contents" data-track={item.tag}>
        <Game
          key={item.id}
          item={item}
          level={1}
          onDone={(ok) => {
            const all = [...results, { tag: item.tag, ok }];
            if (all.length === items.length) leave(all);
            else setResults(all);
          }}
        />
      </div>
      <TTSButton
        key={item.id}
        text={item.kind === 'flash' ? item.prompt : `${item.prompt} ${item.ttsText}`}
        lang={language}
        label={t('Hear it', 'Pakinggan')}
      />
      <Button variant="secondary" onClick={() => leave(results)}>
        {t('Skip for now', 'Laktawan muna')}
      </Button>
    </>
  );
}
