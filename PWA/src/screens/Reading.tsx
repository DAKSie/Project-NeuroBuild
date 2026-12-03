import { useEffect, useState } from 'react';
import { useActivity, useFinish } from '../app/useActivity';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { TEXT_STYLES, TextBlock } from '../components/TextBlock';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { checkReading } from '../lib/check';
import { XP } from '../lib/xp';
import { useStore } from '../store/useStore';

const LISTEN_MS = 1800;

export function Reading() {
  const t = useT();
  const activity = useActivity('reading');
  const finish = useFinish();
  const { textStyle, soundOn } = useStore((s) => s.comfortSettings);
  const { setComfort, awardStyle, styledActivities } = useStore();
  const [mic, setMic] = useState<'idle' | 'listening' | 'done'>('idle');
  const [triedStyle, setTriedStyle] = useState(false);

  useEffect(() => {
    if (mic !== 'listening') return;
    const done = setTimeout(() => setMic('done'), LISTEN_MS);
    return () => clearTimeout(done);
  }, [mic]);

  const styleName = {
    wide: t('wide', 'malapad'),
    standard: t('standard', 'karaniwan'),
    italic: t('italic', 'pahilig'),
    cursive: t('cursive', 'kabit-kabit'),
  }[textStyle];

  const nextStyle = () => {
    setComfort({
      textStyle: TEXT_STYLES[(TEXT_STYLES.indexOf(textStyle) + 1) % TEXT_STYLES.length],
    });
    awardStyle(activity.id);
    setTriedStyle(true);
  };

  return (
    <>
      <TopBar title={t('Reading', 'Pagbasa')} />
      <TextBlock textStyle={textStyle}>{activity.story}</TextBlock>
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
          <span aria-hidden="true">🎤</span>
          {t('Say it', 'Sabihin')}
        </Button>
      </div>
      <p role="status" className="m-0 empty:hidden">
        {mic === 'listening' && (
          <span className="rise block">
            <span aria-hidden="true">👂 </span>
            {t('I am listening…', 'Nakikinig ako…')}
          </span>
        )}
        {mic === 'done' && (
          <span className="rise block">
            <span aria-hidden="true">✅ </span>
            {t('I heard you try. Great job!', 'Narinig kitang sumubok. Magaling!')}
          </span>
        )}
      </p>
      <Button variant="secondary" onClick={nextStyle}>
        <span aria-hidden="true" className="bob inline-block">
          🔤
        </span>
        {t('Try a new style', 'Ibang istilo')} ({styleName})
      </Button>
      <p role="status" className="m-0 text-sm empty:hidden">
        {triedStyle &&
          styledActivities.includes(activity.id) &&
          t(
            `+${XP.newStyle} XP for trying a new style`,
            `+${XP.newStyle} XP sa pagsubok ng istilo`,
          )}
      </p>
      <h2 className="m-0 text-2xl">{activity.question}</h2>
      <div className="flex flex-col gap-2">
        {activity.options.map((option, i) => (
          <Button
            key={option}
            variant="secondary"
            className="text-2xl"
            onClick={() => finish(activity.id, 'reading', checkReading(activity, i))}
          >
            {option}
          </Button>
        ))}
      </div>
    </>
  );
}
