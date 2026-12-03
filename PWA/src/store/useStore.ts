import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  afterTry,
  getDifficultyBand,
  getThemeBand,
  bandFor,
  STEADY,
  type Grade,
  type Outcome,
  type TrackProgress,
} from '../lib/difficulty';
import type { ErrorType } from '../lib/check';
import type { SkillLog } from '../lib/skillRouter';
import type { SkillItem, Tag } from '../mock/skills';
import { afterAnswer, START, stepDown, type SkillProgress } from '../lib/level';
import { addDays, recordPlay, toDay, weekStart, type StreakState } from '../lib/streak';
import type { Lang } from '../lib/tts';
import { QUEST_MAX, XP, xpForAnswer } from '../lib/xp';
import type { Skill } from '../mock/activities';
import type { AvatarId } from '../mock/avatars';
import { CODE_FRIEND, DEMO_FRIEND_CODE, FRIENDS, type Friend } from '../mock/friends';

export const TINTS = ['cream', 'peach', 'butter', 'sky'] as const;
export type Tint = (typeof TINTS)[number];

export interface ComfortSettings {
  fontScale: number;
  letterSpacing: number;
  tint: Tint;
  soundOn: boolean;
  colorMode: 'colorful' | 'calm';
  /** "Use the microphone", a grown-up's switch. */
  micOn: boolean;
  /** Pretend listening, for presentations. Off unless a grown-up turns it on. */
  demoMode: boolean;
  /** How long a Word Wall word stays on screen. */
  flashMs?: number;
}

export type Note = 'first' | 'smoother' | 'steady';

export interface Attempt {
  activityId: string;
  skill: Skill;
  correct: boolean;
  /** Finished with help: earns effort XP only. */
  effortOnly?: boolean;
}

export type LanguageMode = Lang | 'both';

export interface UnderlineLog {
  typed: string;
  target: string;
  distance: number;
  errorType: ErrorType | null;
  hintsUsed: number;
  mode: 'copy' | 'recall';
  difficulty: number;
}

export interface Data extends StreakState {
  xp: number;
  /** The language of the current activity. */
  language: Lang;
  languageMode: LanguageMode;
  /** Only used to pick difficulty and themes. */
  ageYears: number | null;
  grade: Grade | null;
  tracks: Record<Tag, TrackProgress>;
  underlineLog: UnderlineLog[];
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
  skillLog: SkillLog[];
  /** Own best warm-up time per game, in milliseconds. */
  bests: Record<string, number>;
  /** Words collected on the Word Wall shelf. */
  wall: string[];
  /** Team milestones the buddy has already cheered. */
  cheered: number;
  friends: Friend[];
  answerAttempts: Attempt[];
}

interface Actions {
  giveConsent: () => void;
  setProfile: (profile: Pick<Data, 'avatar' | 'nickname' | 'language'>) => void;
  setLanguage: (mode: LanguageMode) => void;
  /** With "Both", the next activity uses the other language. */
  alternateLanguage: () => void;
  setAbout: (ageYears: number, grade: Grade) => void;
  shiftTracks: (shifts: Partial<Record<Tag, number>>) => void;
  tryTrack: (tag: Tag, outcome: Outcome) => void;
  logUnderline: (entry: UnderlineLog) => void;
  logPractice: (entry: Omit<SkillLog, 'day'>) => void;
  setComfort: (patch: Partial<ComfortSettings>) => void;
  submitAnswer: (attempt: Attempt) => number;
  easeActivity: (skill: Skill, activityId: string) => void;
  submitSkill: (item: SkillItem, correct: boolean, ms: number) => { xp: number; note?: Note };
  keepWord: (word: string) => void;
  /** Effort XP for practicing aloud. No accuracy is claimed. */
  addEffort: () => void;
  setCheered: (count: number) => void;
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
    languageMode: 'en',
    ageYears: null,
    grade: null,
    tracks: { PHON: STEADY, ORTHO: STEADY, RAN: STEADY, DUAL: STEADY },
    underlineLog: [],
    avatar: 'fox',
    nickname: '',
    consent: false,
    onboarded: false,
    comfortSettings: {
      fontScale: 1,
      letterSpacing: 0.05,
      tint: 'cream',
      soundOn: true,
      colorMode: 'colorful',
      micOn: true,
      demoMode: false,
    },
    questProgress: 6,
    questWeek: weekStart(today),
    completedActivities: [],
    skills: { reading: START },
    eased: {},
    skillLog: [],
    bests: {},
    wall: [],
    cheered: 1,
    friends: FRIENDS,
    answerAttempts: [],
  };
}

type Profile = Pick<Data, 'ageYears' | 'grade'>;
const baseBand = (s: Profile) => getDifficultyBand(s.grade ?? 'unsure', s.ageYears ?? 7);
/** The difficulty band for one track right now. */
export const trackBand = (s: Profile & Pick<Data, 'tracks'>, tag: Tag) =>
  bandFor(baseBand(s), s.tracks[tag]);
export const themeOf = (s: Profile) => getThemeBand(s.ageYears ?? 7);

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
      setProfile: (profile) =>
        set({
          ...profile,
          languageMode: get().languageMode === 'both' ? 'both' : profile.language,
          onboarded: true,
        }),
      setLanguage: (mode) =>
        set({ languageMode: mode, language: mode === 'both' ? get().language : mode }),
      alternateLanguage: () => {
        const s = get();
        if (s.languageMode === 'both') set({ language: s.language === 'en' ? 'fil' : 'en' });
      },
      setAbout: (ageYears, grade) => set({ ageYears, grade }),
      shiftTracks: (shifts) =>
        set((s) => ({
          tracks: Object.fromEntries(
            Object.entries(s.tracks).map(([tag, p]) => [
              tag,
              { ...STEADY, shift: p.shift + (shifts[tag as Tag] ?? 0) },
            ]),
          ) as Data['tracks'],
        })),
      tryTrack: (tag, outcome) =>
        set((s) => ({
          tracks: { ...s.tracks, [tag]: afterTry(baseBand(s), s.tracks[tag], outcome) },
        })),
      logPractice: (entry) =>
        set((s) => ({
          skillLog: [...s.skillLog, { ...entry, day: toDay(new Date()) }].slice(-200),
        })),
      logUnderline: (entry) =>
        set((s) => ({ underlineLog: [...s.underlineLog, entry].slice(-100) })),
      setComfort: (patch) => set((s) => ({ comfortSettings: { ...s.comfortSettings, ...patch } })),
      submitAnswer: (attempt) => {
        const s = get();
        const today = toDay(new Date());
        const { activityId: id, skill } = attempt;
        const progress = s.skills[skill];
        const played = levelFor(s, skill, id);
        const harder = played > progress.tried;
        const gained =
          xpForAnswer(attempt.correct && !attempt.effortOnly) + (harder ? XP.harder : 0);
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
      submitSkill: (item, correct, ms) => {
        const s = get();
        const entry: SkillLog = {
          tag: item.tag,
          kind: item.kind,
          activityId: item.id,
          correct,
          responseTimeMs: ms,
          hintsUsed: s.skillLog.filter((a) => a.activityId === item.id && !a.correct).length,
          level: levelFor(s, 'reading', item.id),
          day: toDay(new Date()),
        };
        // Warm-ups compare only with the child's own best. Speed never changes XP.
        const speedy = item.tag === 'RAN';
        const best = s.bests[item.kind];
        const note: Note | undefined = !speedy
          ? undefined
          : best === undefined
            ? 'first'
            : ms < best
              ? 'smoother'
              : 'steady';
        set({
          skillLog: [...s.skillLog, entry].slice(-200),
          bests: speedy ? { ...s.bests, [item.kind]: Math.min(best ?? ms, ms) } : s.bests,
        });
        get().tryTrack(item.tag, correct ? 'success' : 'hardMiss');
        const xp = get().submitAnswer({ activityId: item.id, skill: 'reading', correct });
        return { xp, note };
      },
      addEffort: () => {
        const s = get();
        set({ ...recordPlay(s, toDay(new Date())), xp: s.xp + XP.effort });
      },
      setCheered: (cheered) => set({ cheered }),
      keepWord: (word) => set((s) => ({ wall: [...new Set([...s.wall, word])].slice(-30) })),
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
    {
      name: 'gabai',
      version: 3,
      // Keeps a child's progress while dropping settings that no longer exist.
      migrate: (saved) => {
        const old = saved as Partial<Data>;
        const fresh = initialData();
        return {
          ...fresh,
          ...old,
          skills: { reading: old.skills?.reading ?? START },
          comfortSettings: {
            ...fresh.comfortSettings,
            ...old.comfortSettings,
            tint: 'cream' as const,
          },
          languageMode: old.languageMode ?? old.language ?? 'en',
          answerAttempts: (old.answerAttempts ?? []).filter((a) => a.skill === 'reading'),
        };
      },
    },
  ),
);
