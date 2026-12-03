import { useMoodOnOpen } from '../hooks/useBuddyMood';
import { AppIcon } from '../components/AppIcon';
import { Link } from 'react-router-dom';
import { say, useSuggestion } from '../app/useBuddy';
import { useT } from '../app/useT';
import { ActivityCard } from '../components/ActivityCard';
import { BuddyButton } from '../components/buddy/LiveBuddy';
import { buttonClass } from '../components/buttonClass';
import { HintBubble } from '../components/HintBubble';
import { ProgressBar } from '../components/ProgressBar';
import { StreakChip } from '../components/StreakChip';
import { XPChip } from '../components/XPChip';
import { QUEST_MAX } from '../lib/xp';
import { SKILLS, type Skill } from '../mock/activities';
import { avatarIcon } from '../mock/avatars';
import { questThisWeek, useStore } from '../store/useStore';

export function Home() {
  const t = useT();
  const state = useStore();
  const idea = useSuggestion();
  useMoodOnOpen('idle');
  const subtitles: Record<Skill, string> = {
    reading: t('Read a tiny story', 'Magbasa ng munting kuwento'),
    number: t('Find the number spot', 'Hanapin ang puwesto ng numero'),
    handwriting: t('Trace a letter', 'Bakatin ang letra'),
  };
  return (
    <>
      <header className="flex items-center gap-3">
        <h1 className="m-0">
          {t('Hi', 'Kumusta')}, {state.nickname}!{' '}
          <AppIcon name={avatarIcon(state.avatar)} size={36} decorative />
        </h1>
      </header>
      <div className="flex flex-wrap gap-2">
        <StreakChip days={state.streak} label={t('day streak', 'araw na sunod')} />
        <XPChip xp={state.xp} />
      </div>
      <div className="flex items-center gap-2">
        <BuddyButton
          size="lg"
          label={t('Hear the buddy idea', 'Pakinggan ang ideya')}
          onClick={() => idea && say(idea.message)}
        />
        <h2 className="m-0">{t("Today's path", 'Landas ngayon')}</h2>
      </div>
      {(Object.keys(SKILLS) as Skill[]).map((skill) => (
        <ActivityCard
          key={skill}
          to={SKILLS[skill].path}
          icon={SKILLS[skill].icon}
          title={t(SKILLS[skill].en, SKILLS[skill].fil)}
          subtitle={subtitles[skill]}
        />
      ))}
      <ActivityCard
        to="/tracks"
        icon="puzzle"
        title={t('Practice tracks', 'Mga landas ng ensayo')}
        subtitle={t('Sounds, words and warm-ups', 'Tunog, salita at pampainit')}
      />
      <section className="flex flex-col gap-3 rounded-card border-[1.5px] border-line p-4">
        <h2 className="m-0">{t('Your buddy has an idea', 'May ideya ang kaibigan mo')}</h2>
        <HintBubble text={idea?.message ?? null} thinkingLabel={t('Thinking', 'Nag-iisip')} />
        <Link to="/buddy" className={buttonClass()}>
          <AppIcon name="buddy" decorative />
          {t('See the idea', 'Tingnan ang ideya')}
        </Link>
      </section>
      <Link
        to="/team-quest"
        className="block rounded-card border-[1.5px] border-line bg-surface p-4 text-ink no-underline"
      >
        <h2 className="m-0">
          <AppIcon name="teamQuest" decorative /> {t('Team quest', 'Misyon ng tropa')}
        </h2>
        <ProgressBar
          value={questThisWeek(state)}
          max={QUEST_MAX}
          label={t('Together', 'Sama-sama')}
        />
      </Link>
    </>
  );
}
