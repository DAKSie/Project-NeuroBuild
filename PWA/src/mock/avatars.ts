export const AVATARS = [
  { id: 'fox', emoji: '🦊', en: 'Fox', fil: 'Soro' },
  { id: 'panda', emoji: '🐼', en: 'Panda', fil: 'Panda' },
  { id: 'frog', emoji: '🐸', en: 'Frog', fil: 'Palaka' },
  { id: 'owl', emoji: '🦉', en: 'Owl', fil: 'Kuwago' },
  { id: 'turtle', emoji: '🐢', en: 'Turtle', fil: 'Pagong' },
  { id: 'lion', emoji: '🦁', en: 'Lion', fil: 'Leon' },
] as const;

export type AvatarId = (typeof AVATARS)[number]['id'];

export const avatarEmoji = (id: AvatarId) => AVATARS.find((a) => a.id === id)?.emoji ?? '🙂';

/** Generated nicknames: children pick one, they never type a name. */
export const NICKNAMES = [
  'Sunny Otter',
  'Brave Mango',
  'Happy Comet',
  'Kind Tamaraw',
  'Quick Kite',
  'Gentle Wave',
  'Lucky Pebble',
  'Bright Tarsier',
  'Calm Cloud',
  'Jolly Bamboo',
  'Clever Shell',
  'Cozy Star',
];
