import type { AvatarId } from './avatars';

export interface Friend {
  id: string;
  avatar: AvatarId;
  nickname: string;
  /** Shared interest used for matching. Never a place. */
  interest: { en: string; fil: string };
  waiting?: boolean;
}

export const FRIENDS: Friend[] = [
  {
    id: 'f1',
    avatar: 'panda',
    nickname: 'Kind Tamaraw',
    interest: { en: 'space', fil: 'kalawakan' },
  },
  { id: 'f2', avatar: 'frog', nickname: 'Jolly Bamboo', interest: { en: 'animals', fil: 'hayop' } },
  { id: 'f3', avatar: 'owl', nickname: 'Calm Cloud', interest: { en: 'drawing', fil: 'pagguhit' } },
  {
    id: 'f4',
    avatar: 'turtle',
    nickname: 'Clever Shell',
    interest: { en: 'music', fil: 'musika' },
  },
];

export const DEMO_FRIEND_CODE = 'STAR-42';

/** The friend a code resolves to in this prototype. Real codes would be looked up by a server. */
export const CODE_FRIEND: Friend = {
  id: 'code-friend',
  avatar: 'lion',
  nickname: 'Cozy Star',
  interest: { en: 'space', fil: 'kalawakan' },
  waiting: true,
};
