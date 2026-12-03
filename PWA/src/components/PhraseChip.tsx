import type { ReactNode } from 'react';
interface Props {
  children: ReactNode;
  onClick: () => void;
  label?: string;
}

export function PhraseChip({ children, onClick, label }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="min-h-14 min-w-14 rounded-full border-[1.5px] border-line bg-surface px-4 transition-transform duration-100 active:scale-[0.97]"
    >
      {children}
    </button>
  );
}
