import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { afterAnswer, START, stepDown, type SkillProgress } from '../lib/level';
import { addDays, recordPlay, toDay, weekStart, type StreakState } from '../lib/streak';
import type { Lang } from '../lib/tts';
import { QUEST_MAX, XP, xpForAnswer } from '../lib/xp';
import type { Skill } from '../mock/activities';
import type { AvatarId } from '../mock/avatars';
import { CODE_FRIEND, DEMO_FRIEND_CODE, FRIENDS, type Friend } from '../mock/friends';

export const TINTS = ['none', 'cream', 'mint', 'sky'] as const;
export type Tint = (typeof TINTS)[number];

export interface ComfortSettings {
  fontScale: number;
  letterSpacing: number;
  tint: Tint;
  soundOn: boolean;
}

export interface Attempt {
  activityId: string;
  skill: Skill;
  correct: boolean;
}

export interface Data extends StreakState {
  xp: number;
  language: Lang;
  avatar: AvatarId;
  nickname: string;
  consent: boolean;
  onboarded: boolean;
  comfortSettings: ComfortSettings;
  questProgress: number;
  questWeek: string;
  completedActivities: string[];
  skills: Record<Skill, SkillProgress>;
  /** Activities stepped down with "Make it easier", by number of steps. */
  eased: Record<string, number>;
  friends: Friend[];
  answerAttempts: Attempt[];
}

interface Actions {
  giveConsent: () => void;
  setProfile: (profile: Pick<Data, 'avatar' | 'nickname' | 'language'>) => void;
  setLanguage: (language: Lang) => void;
  setComfort: (patch: Partial<ComfortSettings>) => void;
  submitAnswer: (attempt: Attempt) => number;
  easeActivity: (skill: Skill, activityId: string) => void;
  addFriend: (code: string) => boolean;
  blockFriend: (id: string) => void;
  reset: () => void;
}

/** Seeded so the demo opens with a little history, including one frozen day. */
export function initialData(today = toDay(new Date())): Data {
  return {
    xp: 40,
    streak: 3,
    lastPlayedDate: addDays(today, -1),
    freezeDaysLeft: 1,
    playedDates: [addDays(today, -4), addDays(today, -2), addDays(today, -1)],
    frozenDates: [addDays(today, -3)],
    language: 'en',
    avatar: 'fox',
    nickname: '',
    consent: false,
    onboarded: false,
    comfortSettings: {
      fontScale: 1,
      letterSpacing: 0.05,
      tint: 'none',
      soundOn: true,
    },
    questProgress: 6,
    questWeek: weekStart(today),
    completedActivities: [],
    skills: { reading: START, number: START, handwriting: START },
    eased: {},
    friends: FRIENDS,
    answerAttempts: [],
  };
}

/** The level this activity is shown at: the skill's level, less any "easier" steps. */
export const levelFor = (s: Pick<Data, 'skills' | 'eased'>, skill: Skill, activityId: string) =>
  stepDown(s.skills[skill].level, s.eased[activityId] ?? 0);

/** The shared quest starts fresh every Monday. */
export const questThisWeek = (s: Pick<Data, 'questProgress' | 'questWeek'>) =>
  s.questWeek === weekStart(toDay(new Date())) ? s.questProgress : 0;

export const useStore = create<Data & Actions>()(
  persist(
    (set, get) => ({
      ...initialData(),
      giveConsent: () => set({ consent: true }),
      setProfile: (profile) => set({ ...profile, onboarded: true }),
      setLanguage: (language) => set({ language }),
      setComfort: (patch) => set((s) => ({ comfortSettings: { ...s.comfortSettings, ...patch } })),
      submitAnswer: (attempt) => {
        const s = get();
        const today = toDay(new Date());
        const { activityId: id, skill } = attempt;
        const progress = s.skills[skill];
        const played = levelFor(s, skill, id);
        const harder = played > progress.tried;
        const gained = xpForAnswer(attempt.correct) + (harder ? XP.harder : 0);
        const previous = s.answerAttempts.findLast((a) => a.activityId === id);
        const next = afterAnswer(progress, {
          correct: attempt.correct,
          retry: previous?.correct === false,
          eased: Boolean(s.eased[id]),
        });
        // Finishing an activity forgets its "easier" steps.
        const eased = { ...s.eased };
        if (attempt.correct) delete eased[id];
        set({
          ...recordPlay(s, today),
          xp: s.xp + gained,
          eased,
          skills: { ...s.skills, [skill]: { ...next, tried: harder ? played : progress.tried } },
          answerAttempts: [...s.answerAttempts, attempt].slice(-100),
          questWeek: weekStart(today),
          questProgress: Math.min(QUEST_MAX, questThisWeek(s) + (attempt.correct ? 1 : 0)),
          completedActivities: attempt.correct
            ? [...new Set([...s.completedActivities, attempt.activityId])]
            : s.completedActivities,
        });
        return gained;
      },
      easeActivity: (skill, id) =>
        set((s) => ({
          eased: { ...s.eased, [id]: (s.eased[id] ?? 0) + 1 },
          skills: { ...s.skills, [skill]: { ...s.skills[skill], run: 0 } },
        })),
      addFriend: (code) => {
        const s = get();
        if (code.trim().toUpperCase() !== DEMO_FRIEND_CODE) return false;
        if (!s.friends.some((f) => f.id === CODE_FRIEND.id)) {
          set({ friends: [...s.friends, CODE_FRIEND] });
        }
        return true;
      },
      blockFriend: (id) => set((s) => ({ friends: s.friends.filter((f) => f.id !== id) })),
      reset: () => set(initialData()),
    }),
    { name: 'gabai', version: 1 },
  ),
);
