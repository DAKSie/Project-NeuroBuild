import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { FeedbackState, PlayState } from '../app/useActivity';
import { useT } from '../app/useT';
import { GAME_SCREENS } from '../components/games';
import { LevelRow } from '../components/LevelRow';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { findItem, GAMES, pickItem, spokenText, type Kind, type SkillItem } from '../mock/skills';
import { levelFor, trackBand, useStore } from '../store/useStore';

export function SkillPlay() {
  const kind = useParams().kind as Kind;
  const asked = findItem(useSearchParams()[0].get('id') ?? '');
  const language = useStore((s) => s.language);
  // Chosen once, so finishing does not swap the item under the child.
  const [first] = useState(() => {
    if (!GAMES[kind]) return undefined;
    const s = useStore.getState();
    return pickItem(kind, s.language, s.completedActivities, trackBand(s, GAMES[kind].tag));
  });
  const item = asked?.kind === kind && asked.language === language ? asked : first;
  return item ? <Play key={item.id} item={item} /> : <Navigate to="/tracks" replace />;
}

function Play({ item }: { item: SkillItem }) {
  const t = useT();
  const navigate = useNavigate();
  const play = useLocation().state as PlayState | null;
  const level = useStore((s) => levelFor(s, 'reading', item.id));
  const [started] = useState(() => Date.now());
  const Game = GAME_SCREENS[item.kind];

  const done = (correct: boolean) => {
    const { xp, note } = useStore.getState().submitSkill(item, correct, Date.now() - started);
    const misses = useStore
      .getState()
      .skillLog.filter((a) => a.activityId === item.id && !a.correct).length;
    const state: FeedbackState = {
      activityId: item.id,
      retryPath: `/play/skill/${item.kind}?id=${item.id}`,
      xp,
      misses,
      note,
      fromBuddy: play?.fromBuddy,
    };
    navigate(correct ? '/feedback/correct' : '/feedback/try-again', { state, replace: true });
    if (correct) useStore.getState().alternateLanguage();
  };

  return (
    <div className="contents" data-track={item.tag}>
      <TopBar title={t(GAMES[item.kind].en, GAMES[item.kind].fil)} />
      <LevelRow skill="reading" activityId={item.id} />
      <Game item={item} level={level} onDone={done} />
      <TTSButton
        text={spokenText(item)}
        lang={item.language}
        audioId={item.id}
        label={t('Hear it', 'Pakinggan')}
      />
    </div>
  );
}
