import { AppIcon } from './AppIcon';
import type { ReactNode } from 'react';

interface Props {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}

/** A native radio drawn as a big tile. A check mark, not only color, shows the pick. */
export function Choice({ name, checked, onChange, children }: Props) {
  return (
    <label
      className={`flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-card border-2 p-2 text-center has-focus-visible:outline-3 has-focus-visible:outline-team ${
        checked ? 'border-ink bg-surface font-bold' : 'border-line'
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {checked && <AppIcon name="check" size={20} decorative />}
      {children}
    </label>
  );
}
