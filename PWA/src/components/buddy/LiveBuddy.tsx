import { useState } from 'react';
import { useHint } from '../../app/useBuddy';
import { useT } from '../../app/useT';
import { useBuddyMood } from '../../hooks/useBuddyMood';
import { useStore } from '../../store/useStore';
import { Button } from '../Button';
import { HintBubble } from '../HintBubble';
import { Sheet } from '../Sheet';
import { Buddy } from './Buddy';

type Size = 'md' | 'lg';

/** The screen's one animated buddy, following the app's mood. */
export function LiveBuddy({ size = 'lg' }: { size?: Size }) {
  const mood = useBuddyMood((s) => s.mood);
  return <Buddy mood={mood} size={size} />;
}

export function BuddyButton({
  label,
  onClick,
  size = 'md',
}: {
  label: string;
  onClick: () => void;
  size?: Size;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="min-h-14 min-w-14 rounded-card border-0 bg-transparent p-1 active:scale-[0.97]"
    >
      <LiveBuddy size={size} />
    </button>
  );
}

function Hint({ activityId }: { activityId: string }) {
  const t = useT();
  const misses = useStore(
    (s) => s.answerAttempts.filter((a) => a.activityId === activityId && !a.correct).length,
  );
  const hint = useHint(activityId, Math.max(1, misses));
  return <HintBubble text={hint} thinkingLabel={t('Thinking', 'Nag-iisip')} />;
}

/** A corner buddy that opens the hint bubble when tapped. */
export function HintBuddy({ activityId }: { activityId: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex justify-end">
      <BuddyButton
        label={t('Ask the buddy for a hint', 'Humingi ng pahiwatig sa kaibigan')}
        onClick={() => setOpen(true)}
      />
      {open && (
        <Sheet label={t('Hint', 'Pahiwatig')} onClose={() => setOpen(false)}>
          <Hint activityId={activityId} />
          <Button onClick={() => setOpen(false)}>{t('Close', 'Isara')}</Button>
        </Sheet>
      )}
    </div>
  );
}
