import type { ReactNode } from 'react';
import { getActivityFont, type Level } from '../lib/activityFont';

interface Props {
  level: Level;
  item?: number;
  children: ReactNode;
}

export function TextBlock({ level, item, children }: Props) {
  return (
    <p
      className="m-0 rounded-card border-[1.5px] border-line bg-surface p-4 leading-[1.7]"
      data-level={level}
      style={getActivityFont(level, item)}
    >
      {children}
    </p>
  );
}
