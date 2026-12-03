import { HintBuddy } from '../components/buddy/LiveBuddy';
import { useMoodOnOpen } from '../hooks/useBuddyMood';
import { AppIcon } from '../components/AppIcon';
import { LevelRow } from '../components/LevelRow';
import { useState } from 'react';
import { useActivity, useFinish } from '../app/useActivity';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { TopBar } from '../components/TopBar';
import { TraceCanvas } from '../components/TraceCanvas';
import { TTSButton } from '../components/TTSButton';
import { scoreTrace } from '../lib/check';
import { getActivityFont } from '../lib/activityFont';
import { TRACES, type Point } from '../mock/activities';
import { levelFor, useStore } from '../store/useStore';

export function Handwriting() {
  const t = useT();
  const activity = useActivity('handwriting');
  const finish = useFinish();
  useMoodOnOpen('idle');
  const language = useStore((s) => s.language);
  const soundOn = useStore((s) => s.comfortSettings.soundOn);
  const [drawn, setDrawn] = useState<Point[][]>([]);
  const level = useStore((s) => levelFor(s, 'handwriting', activity.id));
  const prompt = t('Trace the letter', 'Bakatin ang letrang');
  const question = `${prompt} ${activity.letter}`;

  return (
    <>
      <TopBar title={t('Handwriting', 'Pagsulat')} />
      <HintBuddy activityId={activity.id} />
      <LevelRow skill="handwriting" activityId={activity.id} />
      <h2 className="m-0 text-3xl">
        {prompt}{' '}
        <span style={getActivityFont(level, TRACES.indexOf(activity))}>{activity.letter}</span>
      </h2>
      <TTSButton
        text={question}
        lang={language}
        soundOn={soundOn}
        label={t('Hear it', 'Pakinggan')}
        fallbackNote={t('No voice right now. Read along:', 'Walang boses ngayon. Sabayan:')}
      />
      <TraceCanvas guide={activity.strokes} drawn={drawn} onChange={setDrawn} label={question} />
      <p className="m-0 text-sm text-ink-2">
        <AppIcon name="pencil" size={24} decorative />{' '}
        {t(
          'Start at a green dot. On a keyboard, select the pad and press Space.',
          'Magsimula sa berdeng tuldok. Sa keyboard, piliin ang pad at pindutin ang Space.',
        )}
      </p>
      <Button
        disabled={!drawn.length}
        onClick={() => finish(activity.id, 'handwriting', scoreTrace(activity, drawn).pass)}
      >
        {t('Done', 'Tapos na')}
      </Button>
      <Button variant="secondary" onClick={() => setDrawn([])}>
        {t('Start over', 'Umulit')}
      </Button>
    </>
  );
}
