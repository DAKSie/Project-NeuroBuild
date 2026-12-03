import { Link } from 'react-router-dom';

interface Props {
  to: string;
  icon: string;
  title: string;
  subtitle: string;
}

export function ActivityCard({ to, icon, title, subtitle }: Props) {
  return (
    <Link
      to={to}
      className="flex min-h-14 items-center gap-4 rounded-card border-[1.5px] border-line bg-surface p-4 text-ink no-underline transition-transform duration-100 active:scale-[0.97]"
    >
      <span aria-hidden="true" className="text-3xl">
        {icon}
      </span>
      <span className="flex-1">
        <span className="block font-bold">{title}</span>
        <span className="block text-sm text-ink-2">{subtitle}</span>
      </span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}
