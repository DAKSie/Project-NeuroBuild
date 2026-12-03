export type Variant = 'primary' | 'secondary';

const base =
  'inline-flex min-h-14 min-w-14 items-center justify-center gap-2 rounded-full border-[1.5px] px-6 py-2 text-center font-bold no-underline transition-transform duration-100 active:scale-[0.97] disabled:cursor-default disabled:opacity-50';

export const buttonClass = (variant: Variant = 'primary') =>
  `${base} ${variant === 'primary' ? 'border-ink bg-ink text-bg' : 'border-line bg-surface text-ink'}`;
