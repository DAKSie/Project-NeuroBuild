import { Link } from 'react-router-dom';
import { buttonClass } from '../components/buttonClass';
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
import { TrackBadge } from '../components/TrackCard';
import { findItem, type Tag } from '../mock/skills';
import { useStore } from '../store/useStore';

export function Me() {
  const t = useT();
  const state = useStore();
  const [comfort, setComfort] = useState(false);
  const today = toDay(new Date());
  const first = addDays(weekStart(today), -7);
  const days = Array.from({ length: 14 }, (_, i) => addDays(first, i));
  const tagOf = (id: string): Tag => findItem(id)?.tag ?? 'ORTHO';
  const groups: { tags: Tag[]; name: string }[] = [
    { tags: ['PHON'], name: t('Sounds', 'Mga tunog') },
    { tags: ['ORTHO'], name: t('Words', 'Mga salita') },
    { tags: ['RAN', 'DUAL'], name: t('Speed', 'Bilis') },
  ];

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
        {groups.map(({ tags, name }) => {
          const n = state.completedActivities.filter((id) => tags.includes(tagOf(id))).length;
          return (
            <li key={name} data-track={tags[0]} className="rounded-card bg-(--track-tint) p-3">
              <span className="flex items-center gap-2 font-bold">
                <TrackBadge tag={tags[0]} />
                {name}
              </span>
              <span role="img" aria-label={`${n} ${t('stars', 'bituin')}`} className="text-2xl">
                {n === 0 ? (
                  <AppIcon name="starEmpty" className="bob" decorative />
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
      <Link to="/grown-up-settings" className={buttonClass('secondary')}>
        <AppIcon name="gear" decorative />
        {t('Grown-up settings', 'Para sa nakatatanda')}
      </Link>
      {comfort && <ComfortSheet onClose={() => setComfort(false)} />}
    </>
  );
}
