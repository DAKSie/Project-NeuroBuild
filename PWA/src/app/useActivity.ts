import { useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { findActivity, pickActivity, SKILLS, type Activity, type Skill } from '../mock/activities';
import { useStore } from '../store/useStore';

export interface PlayState {
  fromBuddy?: boolean;
}

export interface FeedbackState extends PlayState {
  activityId: string;
  retryPath: string;
  xp: number;
  /** How many misses this activity has had, for gentler-to-clearer hints. */
  misses: number;
  /** Warm-up games: how this round went against the child's own best. */
  note?: 'first' | 'smoother' | 'steady';
}

/** The activity asked for by `?id=`, or the next one for this skill. */
export function useActivity<S extends Skill>(skill: S) {
  const language = useStore((s) => s.language);
  const requested = useSearchParams()[0].get('id');
  return useMemo(() => {
    const asked = requested ? findActivity(requested) : undefined;
    const fits =
      asked?.skill === skill && (asked.skill !== 'reading' || asked.language === language);
    const s = useStore.getState();
    const last = s.answerAttempts.at(-1)?.activityId;
    const activity = fits ? asked : pickActivity(skill, language, s.completedActivities, last);
    return activity as Extract<Activity, { skill: S }>;
  }, [skill, language, requested]);
}

/** Records a checked answer and moves to the matching feedback screen. */
export function useFinish() {
  const navigate = useNavigate();
  const play = useLocation().state as PlayState | null;
  return (activityId: string, skill: Skill, correct: boolean) => {
    const xp = useStore.getState().submitAnswer({ activityId, skill, correct });
    const misses = useStore
      .getState()
      .answerAttempts.filter((a) => a.activityId === activityId && !a.correct).length;
    const state: FeedbackState = {
      activityId,
      retryPath: `${SKILLS[skill].path}?id=${activityId}`,
      xp,
      misses,
      fromBuddy: play?.fromBuddy,
    };
    navigate(correct ? '/feedback/correct' : '/feedback/try-again', { state, replace: true });
  };
}
