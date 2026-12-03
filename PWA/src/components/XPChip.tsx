import { Chip } from './Chip';

export function XPChip({ xp }: { xp: number }) {
  return <Chip icon="⭐" accent="var(--xp)" label={`${xp} XP`} />;
}
