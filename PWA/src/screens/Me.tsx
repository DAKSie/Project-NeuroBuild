import { AppIcon } from '../components/AppIcon';
import { useState } from 'react';
import { useT } from '../app/useT';
import { AvatarTag } from '../components/AvatarTag';
import { Button } from '../components/Button';
import { ComfortSheet } from '../components/ComfortSheet';
import { StreakChip } from '../components/StreakChip';
import { TopBar } from '../components/TopBar';
import { XPChip } from '../components/XPChip';
import { addDays, toDay, weekStart } from '../lib/streak';
import { findActivity, SKILLS, type Skill } from '../mock/activities';
import { useStore } from '../store/useStore';

export function Me() {
  const t = useT();
  const state = useStore();
  const [comfort, setComfort] = useState(false);
  const today = toDay(new Date());
  const first = addDays(weekStart(today), -7);
  const days = Array.from({ length: 14 }, (_, i) => addDays(first, i));
  const stars = (skill: Skill) =>
    state.completedActivities.filter((id) => findActivity(id)?.skill === skill).length;

  return (
    <>
      <TopBar title={t('Me', 'Ako')} />
      <AvatarTag avatar={state.avatar} nickname={state.nickname} />
      <div className="flex flex-wrap gap-2">
        <XPChip xp={state.xp} />
        <StreakChip days={state.streak} label={t('day streak', 'araw na sunod')} />
      </div>

      <h2 className="m-0">{t('Star map', 'Mapa ng bituin')}</h2>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {(Object.keys(SKILLS) as Skill[]).map((skill) => {
          const n = stars(skill);
          const name = t(SKILLS[skill].en, SKILLS[skill].fil);
          return (
            <li key={skill} className="rounded-card bg-surface p-3">
              <span className="block font-bold">
                <AppIcon name={SKILLS[skill].icon} size={24} decorative /> {name}
              </span>
              <span role="img" aria-label={`${n} ${t('stars', 'bituin')}`} className="text-2xl">
                {n === 0 ? (
                  <AppIcon name="starEmpty" className="bob text-ink-2" decorative />
                ) : (
                  Array.from({ length: n }, (_, i) => (
                    <AppIcon key={i} name="star" className="pop" decorative />
                  ))
                )}
              </span>
            </li>
          );
        })}
      </ul>

      <h2 className="m-0">{t('My days', 'Mga araw ko')}</h2>
      <ol className="m-0 grid list-none grid-cols-7 gap-1 p-0 text-center text-sm">
        {days.map((day) => {
          const mark = state.playedDates.includes(day)
            ? { icon: 'streak' as const, name: t('played', 'naglaro') }
            : state.frozenDates.includes(day)
              ? { icon: 'freeze' as const, name: t('freeze day', 'araw ng pahinga') }
              : null;
          return (
            <li
              key={day}
              aria-current={day === today ? 'date' : undefined}
              className={`flex min-h-14 flex-col items-center rounded-lg border-2 ${
                day === today ? 'border-ink font-bold' : 'border-line'
              }`}
            >
              {Number(day.slice(-2))}
              {mark && <AppIcon name={mark.icon} size={22} label={mark.name} />}
            </li>
          );
        })}
      </ol>
      <p className="m-0 text-sm">
        <AppIcon name="streak" size={22} decorative /> {t('played', 'naglaro')} ·{' '}
        <AppIcon name="freeze" size={22} decorative />{' '}
        {t('freeze day: your streak rests safely', 'araw ng pahinga: ligtas ang sunod-sunod mo')}
      </p>
      <Button variant="secondary" onClick={() => setComfort(true)}>
        <AppIcon name="settings" decorative />
        {t('Comfort menu', 'Menu ng ginhawa')}
      </Button>
      {comfort && <ComfortSheet onClose={() => setComfort(false)} />}
    </>
  );
}
