import { Link } from 'react-router-dom';
import type { IconName } from '../lib/icons';
import type { Tag } from '../mock/skills';
import { AppIcon } from './AppIcon';

/** Every track color comes with its own shape, so color is never the only cue. */
const SHAPES: Record<Tag, string> = {
  PHON: 'M12 2a10 10 0 100 20a10 10 0 000-20Z',
  ORTHO: 'M3 3h18v18H3Z',
  RAN: 'M12 2L23 21H1Z',
  DUAL: 'M7 3h10l6 9l-6 9H7l-6-9Z',
};

export function TrackBadge({ tag }: { tag: Tag }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" className="shrink-0">
      <path d={SHAPES[tag]} fill="var(--track)" />
    </svg>
  );
}

interface Props {
  to: string;
  tag: Tag;
  art: IconName;
  title: string;
  subtitle: string;
}

export function TrackCard({ to, tag, art, title, subtitle }: Props) {
  return (
    <Link
      to={to}
      data-track={tag}
      className="flex min-h-24 items-center gap-3 rounded-card border-2 border-(--track) bg-(--track-tint) p-3 text-ink no-underline transition-transform duration-100 active:scale-[0.97]"
    >
      <span className="illustration grid size-20 shrink-0 place-items-center rounded-card bg-bg">
        <AppIcon name={art} size={60} decorative />
      </span>
      <span className="flex-1">
        <span className="flex items-center gap-2 font-bold">
          <TrackBadge tag={tag} />
          {title}
        </span>
        <span className="block text-sm">{subtitle}</span>
      </span>
    </Link>
  );
}
