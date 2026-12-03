import { useT } from '../app/useT';
import { ProgressBar } from '../components/ProgressBar';
import { TopBar } from '../components/TopBar';
import { QUEST_MAX } from '../lib/xp';
import { ACHIEVEMENTS } from '../mock/achievements';
import { avatarEmoji } from '../mock/avatars';
import { questThisWeek, useStore } from '../store/useStore';

export function TeamQuest() {
  const t = useT();
  const progress = useStore(questThisWeek);
  const { friends, avatar, nickname } = useStore();
  const team = [{ id: 'me', avatar, nickname }, ...friends.filter((f) => !f.waiting)];

  return (
    <>
      <TopBar title={t('Team quest', 'Misyon ng tropa')} />
      <ProgressBar value={progress} max={QUEST_MAX} label={t('Together', 'Sama-sama')} />
      <p className="m-0 text-sm">
        <span aria-hidden="true">🔁 </span>
        {t('A fresh quest starts every Monday.', 'May bagong misyon tuwing Lunes.')}
      </p>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {ACHIEVEMENTS.map((a) => {
          const open = progress >= a.at;
          return (
            <li
              key={a.id}
              className={`flex items-center gap-4 rounded-card border-2 p-3 ${
                open ? 'border-success bg-surface' : 'border-dashed border-line'
              }`}
            >
              <span aria-hidden="true" className={`text-3xl ${open ? 'pop inline-block' : ''}`}>
                {open ? a.icon : '🔒'}
              </span>
              <span>
                <span className="block font-bold">{t(a.en, a.fil)}</span>
                <span className="block text-sm text-ink-2">
                  {open
                    ? t('Unlocked together', 'Nabuksan nang sabay')
                    : t(`Opens at ${a.at}`, `Bubukas sa ${a.at}`)}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <h2 className="m-0">{t('Our team', 'Ang tropa natin')}</h2>
      <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
        {team.map((member, i) => (
          <li key={member.id} className="flex flex-col items-center gap-1 text-center text-sm">
            <span aria-hidden="true" className={`text-4xl ${i === 0 ? 'bob inline-block' : ''}`}>
              {avatarEmoji(member.avatar)}
            </span>
            {member.nickname}
          </li>
        ))}
      </ul>
    </>
  );
}
