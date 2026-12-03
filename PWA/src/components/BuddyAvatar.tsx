interface Props {
  mood?: 'happy' | 'cheer' | 'think';
  size?: string;
  idle?: boolean;
}

const MOUTH = { happy: 'M36 60q14 12 28 0', cheer: 'M34 56q16 26 32 0z', think: 'M40 64h20' };

export function BuddyAvatar({ mood = 'happy', size = '5rem', idle = false }: Props) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label="Your buddy"
      className={`shrink-0 ${idle ? 'bob' : ''}`}
    >
      <circle cx="50" cy="52" r="42" fill="var(--team)" />
      <circle cx="50" cy="52" r="34" fill="var(--bg)" />
      <circle cx="50" cy="8" r="6" fill="var(--xp)" />
      <circle cx="38" cy="44" r="5" fill="var(--text)" />
      <circle cx="62" cy="44" r="5" fill="var(--text)" />
      <path
        d={MOUTH[mood]}
        fill={mood === 'cheer' ? 'var(--text)' : 'none'}
        stroke="var(--text)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
