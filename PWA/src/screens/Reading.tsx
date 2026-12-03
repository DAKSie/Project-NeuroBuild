import { HintBuddy } from '../components/buddy/LiveBuddy';
import { useMoodOnOpen } from '../hooks/useBuddyMood';
import { useActivity, useFinish } from '../app/useActivity';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { MicButton } from '../components/MicButton';
import { LevelRow } from '../components/LevelRow';
import { TextBlock } from '../components/TextBlock';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { checkReading } from '../lib/check';
import { getActivityFont } from '../lib/activityFont';
import { READING } from '../mock/activities';
import { levelFor, useStore } from '../store/useStore';

export function Reading() {
  const t = useT();
  const activity = useActivity();
  const finish = useFinish();
  useMoodOnOpen('idle');
  const level = useStore((s) => levelFor(s, 'reading', activity.id));
  const item = READING.indexOf(activity);
  const font = getActivityFont(level, item);
  return (
    <>
      <TopBar title={t('Reading', 'Pagbasa')} />
      <HintBuddy activityId={activity.id} />
      <LevelRow skill="reading" activityId={activity.id} />
      <TextBlock level={level} item={item}>
        {activity.story}
      </TextBlock>
      <div className="grid grid-cols-2 items-start gap-2">
        <TTSButton
          text={`${activity.story} ${activity.question}`}
          lang={activity.language}
          audioId={activity.id}
          label={t('Hear it', 'Pakinggan')}
        />
        <MicButton text={activity.story} lang={activity.language} />
      </div>
      <h2 className="m-0 text-center text-balance" style={font}>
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
