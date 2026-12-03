import { useState } from 'react';
import { ActivityCard } from '../components/ActivityCard';
import { AvatarTag } from '../components/AvatarTag';
import { BottomNav } from '../components/BottomNav';
import { BuddyAvatar } from '../components/BuddyAvatar';
import { ComfortSheet } from '../components/ComfortSheet';
import { Button } from '../components/Button';
import { HintBubble } from '../components/HintBubble';
import { NumberLine } from '../components/NumberLine';
import { PhraseChip } from '../components/PhraseChip';
import { ProgressBar } from '../components/ProgressBar';
import { Sheet } from '../components/Sheet';
import { StreakChip } from '../components/StreakChip';
import { TextBlock } from '../components/TextBlock';
import { TopBar } from '../components/TopBar';
import { TraceCanvas } from '../components/TraceCanvas';
import { TTSButton } from '../components/TTSButton';
import { XPChip } from '../components/XPChip';
import { TRACES, type Point } from '../mock/activities';

/** Development only: /#/dev/components */
export default function Gallery() {
  const [sheet, setSheet] = useState(false);
  const [spot, setSpot] = useState(3);
  const [comfort, setComfort] = useState(false);
  const [ink, setInk] = useState<Point[][]>([]);
  return (
    <main className="mx-auto flex max-w-[480px] flex-col gap-4 bg-bg p-4">
      <TopBar title="Components" />
      <Button>Primary</Button>
      <Button variant="secondary" onClick={() => setSheet(true)}>
        Secondary (opens sheet)
      </Button>
      <Button variant="secondary" onClick={() => setComfort(true)}>
        Comfort sheet
      </Button>
      {comfort && <ComfortSheet onClose={() => setComfort(false)} />}
      <div className="flex gap-2">
        <XPChip xp={120} />
        <StreakChip days={3} label="days" />
      </div>
      <ActivityCard to="." icon="reading" title="Reading" subtitle="A short story" />
      <BuddyAvatar idle />
      <NumberLine value={spot} onChange={setSpot} label="Number line" />
      <TraceCanvas guide={TRACES[0].strokes} drawn={ink} onChange={setInk} label="Trace pad" />
      <HintBubble text={null} thinkingLabel="Thinking" />
      <HintBubble text="What do you see first?" thinkingLabel="Thinking" />
      {([1, 2, 3] as const).map((level) => (
        <TextBlock key={level} level={level}>
          The cat sat on the mat. ({level})
        </TextBlock>
      ))}
      <TTSButton text="The cat sat." lang="en" label="Hear it" fallbackNote="Read along:" />
      <ProgressBar value={6} max={10} label="Team quest" />
      <AvatarTag avatar="fox" nickname="Sunny Otter" />
      <PhraseChip onClick={() => undefined}>Nice try!</PhraseChip>
      <BottomNav items={[{ to: '/', icon: 'home', label: 'Home' }]} />
      {sheet && (
        <Sheet label="Demo sheet" onClose={() => setSheet(false)}>
          <p>Tap outside or press Escape to close.</p>
        </Sheet>
      )}
    </main>
  );
}
