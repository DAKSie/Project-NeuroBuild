import { BuddyAvatar } from './BuddyAvatar';

interface Props {
  text: string | null;
  thinkingLabel: string;
}

/** A buddy speech bubble. `text === null` shows the typing indicator. */
export function HintBubble({ text, thinkingLabel }: Props) {
  return (
    <div className="rise flex items-start gap-3" role="status">
      <BuddyAvatar mood={text ? 'happy' : 'think'} size="3.5rem" />
      <div className="flex-1 rounded-card rounded-tl-none border-[1.5px] border-line bg-surface p-4">
        {text ?? (
          <span className="flex items-center gap-1">
            <span className="sr-only">{thinkingLabel}</span>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                aria-hidden="true"
                className="dot size-2 rounded-full bg-ink-2"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
