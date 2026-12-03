import type { ReactNode } from 'react';
import { getActivityFont, type Level } from '../lib/activityFont';

/** About two lines of activity text on a phone. Anything longer reads better left-aligned. */
export const SHORT = 48;

interface Props {
  text: string;
  level: Level;
  item?: number;
  /** The same text with markup, when part of it needs to stand out. */
  children?: ReactNode;
}

export function ActivityText({ text, level, item, children }: Props) {
  const short = text.length <= SHORT;
  return (
    <div
      className={`flex min-h-32 flex-col justify-center rounded-card border-[1.5px] border-line bg-(--track-tint,var(--surface)) p-6 ${short ? 'items-center' : 'items-start'}`}
    >
      <p
        data-activity-text
        className="m-0 leading-[1.8]"
        style={{
          ...getActivityFont(level, item),
          textAlign: short ? 'center' : 'left',
          textWrap: 'balance',
          maxWidth: short ? '22ch' : '28ch',
        }}
      >
        {children ?? text}
      </p>
    </div>
  );
}
