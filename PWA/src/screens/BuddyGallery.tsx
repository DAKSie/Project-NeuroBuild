import { Button } from '../components/Button';
import { Buddy } from '../components/buddy/Buddy';
import { MOODS } from '../components/buddy/renderers/types';
import { LiveBuddy } from '../components/buddy/LiveBuddy';
import { BUDDY_NAME } from '../config/buddy';
import { useBuddyMood } from '../hooks/useBuddyMood';
import { speak } from '../lib/tts';

/** Development only: /#/dev/buddy */
export default function BuddyGallery() {
  const mood = useBuddyMood((s) => s.mood);
  const setMood = useBuddyMood((s) => s.setMood);
  return (
    <main className="mx-auto flex max-w-[480px] flex-col items-center gap-4 bg-bg p-4">
      <h1 className="m-0">
        {BUDDY_NAME}: {mood}
      </h1>
      <div className="grid min-h-48 place-items-center">
        <LiveBuddy />
      </div>
      <div className="grid w-full grid-cols-2 gap-2">
        {MOODS.map((m) => (
          <Button key={m} variant="secondary" onClick={() => setMood(m)}>
            {m}
          </Button>
        ))}
      </div>
      <Button onClick={() => speak('Hello! Let us play with words together.', 'en')}>
        Speak a line
      </Button>
      <p className="m-0">Still sizes: sm and md</p>
      <div className="flex items-end gap-4">
        <Buddy mood="idle" size="sm" still />
        <Buddy mood="idle" size="md" still />
      </div>
    </main>
  );
}
