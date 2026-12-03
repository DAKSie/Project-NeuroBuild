import { useState } from 'react';
import { useActivity, useFinish } from '../app/useActivity';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { TopBar } from '../components/TopBar';
import { TraceCanvas } from '../components/TraceCanvas';
import { TTSButton } from '../components/TTSButton';
import { scoreTrace } from '../lib/check';
import type { Point } from '../mock/activities';
import { useStore } from '../store/useStore';

export function Handwriting() {
  const t = useT();
  const activity = useActivity('handwriting');
  const finish = useFinish();
  const language = useStore((s) => s.language);
  const soundOn = useStore((s) => s.comfortSettings.soundOn);
  const [drawn, setDrawn] = useState<Point[][]>([]);
  const question = t(
    `Trace the letter ${activity.letter}`,
    `Bakatin ang letrang ${activity.letter}`,
  );

  return (
    <>
      <TopBar title={t('Handwriting', 'Pagsulat')} />
      <h2 className="m-0 text-3xl">{question}</h2>
      <TTSButton
        text={question}
        lang={language}
        soundOn={soundOn}
        label={t('Hear it', 'Pakinggan')}
        fallbackNote={t('No voice right now. Read along:', 'Walang boses ngayon. Sabayan:')}
      />
      <TraceCanvas guide={activity.strokes} drawn={drawn} onChange={setDrawn} label={question} />
      <p className="m-0 text-sm text-ink-2">
        <span aria-hidden="true" className="bob inline-block">
          ✏️{' '}
        </span>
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
