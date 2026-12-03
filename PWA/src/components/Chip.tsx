import type { IconName } from '../lib/icons';
import { AppIcon } from './AppIcon';
interface Props {
  icon: IconName;
  accent: string;
  label: string;
}

/** Accent color is only a border: the icon and text carry the meaning. */
export function Chip({ icon, accent, label }: Props) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border-2 bg-surface px-4 py-1 font-bold"
      style={{ borderColor: accent }}
    >
      <AppIcon name={icon} size={24} decorative />
      {label}
    </span>
  );
}
