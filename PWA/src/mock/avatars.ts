export const AVATARS = [
  { id: 'fox', icon: 'avatarFox', en: 'Fox', fil: 'Soro' },
  { id: 'panda', icon: 'avatarPanda', en: 'Panda', fil: 'Panda' },
  { id: 'frog', icon: 'avatarFrog', en: 'Frog', fil: 'Palaka' },
  { id: 'owl', icon: 'avatarOwl', en: 'Owl', fil: 'Kuwago' },
  { id: 'turtle', icon: 'avatarTurtle', en: 'Turtle', fil: 'Pagong' },
  { id: 'lion', icon: 'avatarLion', en: 'Lion', fil: 'Leon' },
] as const;

export type AvatarId = (typeof AVATARS)[number]['id'];

export const avatarIcon = (id: AvatarId) => AVATARS.find((a) => a.id === id)?.icon ?? 'buddy';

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
