import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { FeedbackState, PlayState } from '../app/useActivity';
import { useT } from '../app/useT';
import { GAME_SCREENS } from '../components/games';
import { LevelRow } from '../components/LevelRow';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { findItem, GAMES, pickItem, type Kind, type SkillItem } from '../mock/skills';
import { levelFor, useStore } from '../store/useStore';

export function SkillPlay() {
  const kind = useParams().kind as Kind;
  const asked = findItem(useSearchParams()[0].get('id') ?? '');
  const language = useStore((s) => s.language);
  // Chosen once, so finishing does not swap the item under the child.
  const [first] = useState(() =>
    GAMES[kind] ? pickItem(kind, language, useStore.getState().completedActivities) : undefined,
  );
  const item = asked?.kind === kind && asked.language === language ? asked : first;
  return item ? <Play key={item.id} item={item} /> : <Navigate to="/tracks" replace />;
}

function Play({ item }: { item: SkillItem }) {
  const t = useT();
  const navigate = useNavigate();
  const play = useLocation().state as PlayState | null;
  const soundOn = useStore((s) => s.comfortSettings.soundOn);
  const level = useStore((s) => levelFor(s, 'reading', item.id));
  const [started] = useState(() => Date.now());
  const Game = GAME_SCREENS[item.kind];
  // The prompt, plus the word to listen for. A flashed word is not given away.
  const spoken =
    item.kind === 'chunk'
      ? item.ttsText
      : item.kind === 'flash'
        ? item.prompt
        : `${item.prompt} ${item.ttsText}`;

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
  };

  return (
    <>
      <TopBar title={t(GAMES[item.kind].en, GAMES[item.kind].fil)} />
      <LevelRow skill="reading" activityId={item.id} />
      <Game item={item} level={level} onDone={done} />
      <TTSButton
        text={spoken}
        lang={item.language}
        soundOn={soundOn}
        label={t('Hear it', 'Pakinggan')}
        fallbackNote={t('No voice right now. Read along:', 'Walang boses ngayon. Sabayan:')}
      />
    </>
  );
}
