import { Chip } from './Chip';

export function StreakChip({ days, label }: { days: number; label: string }) {
  return <Chip icon="streak" accent="var(--success)" label={`${days} ${label}`} />;
}
