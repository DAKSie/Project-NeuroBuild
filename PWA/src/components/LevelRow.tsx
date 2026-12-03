import { useT } from '../app/useT';
import { LEVEL_NAMES } from '../lib/activityFont';
import { XP } from '../lib/xp';
import type { Skill } from '../mock/activities';
import { levelFor, useStore } from '../store/useStore';
import { AppIcon } from './AppIcon';
import { Button } from './Button';

/** The activity's friendly level name, with a way to step it down. */
export function LevelRow({ skill, activityId }: { skill: Skill; activityId: string }) {
  const t = useT();
  const level = useStore((s) => levelFor(s, skill, activityId));
  const tried = useStore((s) => s.skills[skill].tried);
  const ease = useStore((s) => s.easeActivity);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p role="status" className="m-0 font-bold">
        {t(...LEVEL_NAMES[level])}
        {level > tried && (
          <span className="block text-sm font-normal">
            {t(`New challenge: +${XP.harder} XP`, `Bagong hamon: +${XP.harder} XP`)}
          </span>
        )}
      </p>
      {level > 1 && (
        <Button variant="secondary" onClick={() => ease(skill, activityId)}>
          <AppIcon name="easier" decorative />
          {t('Make it easier', 'Gawing mas madali')}
        </Button>
      )}
    </div>
  );
}
