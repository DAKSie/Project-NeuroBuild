import { AppIcon } from '../components/AppIcon';
import { useEffect, useState } from 'react';
import { useActivity, useFinish } from '../app/useActivity';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { LevelRow } from '../components/LevelRow';
import { TextBlock } from '../components/TextBlock';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { checkReading } from '../lib/check';
import { getActivityFont } from '../lib/activityFont';
import { READING } from '../mock/activities';
import { levelFor, useStore } from '../store/useStore';

const LISTEN_MS = 1800;

export function Reading() {
  const t = useT();
  const activity = useActivity('reading');
  const finish = useFinish();
  const soundOn = useStore((s) => s.comfortSettings.soundOn);
  const level = useStore((s) => levelFor(s, 'reading', activity.id));
  const item = READING.indexOf(activity);
  const font = getActivityFont(level, item);
  const [mic, setMic] = useState<'idle' | 'listening' | 'done'>('idle');

  useEffect(() => {
    if (mic !== 'listening') return;
    const done = setTimeout(() => setMic('done'), LISTEN_MS);
    return () => clearTimeout(done);
  }, [mic]);

  return (
    <>
      <TopBar title={t('Reading', 'Pagbasa')} />
      <LevelRow skill="reading" activityId={activity.id} />
      <TextBlock level={level} item={item}>
        {activity.story}
      </TextBlock>
      <div className="grid grid-cols-2 items-start gap-2">
        <TTSButton
          text={`${activity.story} ${activity.question}`}
          lang={activity.language}
          soundOn={soundOn}
          label={t('Hear it', 'Pakinggan')}
          fallbackNote={t('No voice right now. Read along:', 'Walang boses ngayon. Sabayan:')}
        />
        <Button
          variant="secondary"
          disabled={mic === 'listening'}
          onClick={() => setMic('listening')}
        >
          <AppIcon name="microphone" decorative />
          {t('Say it', 'Sabihin')}
        </Button>
      </div>
      <p role="status" className="m-0 empty:hidden">
        {mic === 'listening' && (
          <span className="rise block">
            <AppIcon name="ear" decorative /> {t('I am listening…', 'Nakikinig ako…')}
          </span>
        )}
        {mic === 'done' && (
          <span className="rise block">
            <AppIcon name="done" decorative />{' '}
            {t('I heard you try. Great job!', 'Narinig kitang sumubok. Magaling!')}
          </span>
        )}
      </p>
      <h2 className="m-0" style={font}>
        {activity.question}
      </h2>
      <div className="flex flex-col gap-2">
        {activity.options.map((option, i) => (
          <Button
            key={option}
            variant="secondary"
            style={font}
            onClick={() => finish(activity.id, 'reading', checkReading(activity, i))}
          >
            {option}
          </Button>
        ))}
      </div>
    </>
  );
}
