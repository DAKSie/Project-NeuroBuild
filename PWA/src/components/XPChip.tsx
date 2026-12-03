import { Chip } from './Chip';

export function XPChip({ xp }: { xp: number }) {
  return <Chip icon="xp" accent="var(--text)" label={`${xp} XP`} />;
}
