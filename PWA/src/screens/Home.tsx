import { Link } from 'react-router-dom';
import { say, useSuggestion } from '../app/useBuddy';
import { useT } from '../app/useT';
import { useTrackCards } from '../app/useTrackCards';
import { AppIcon } from '../components/AppIcon';
import { BuddyButton } from '../components/buddy/LiveBuddy';
import { buttonClass } from '../components/buttonClass';
import { HintBubble } from '../components/HintBubble';
import { ProgressBar } from '../components/ProgressBar';
import { StreakChip } from '../components/StreakChip';
import { TrackCard } from '../components/TrackCard';
import { XPChip } from '../components/XPChip';
import { useMoodOnOpen } from '../hooks/useBuddyMood';
import { nextGame } from '../lib/skillRouter';
import { QUEST_MAX } from '../lib/xp';
import { avatarIcon } from '../mock/avatars';
import { GAMES } from '../mock/skills';
import { questThisWeek, useStore } from '../store/useStore';

export function Home() {
  const t = useT();
  const state = useStore();
  const idea = useSuggestion();
  const cards = useTrackCards();
  useMoodOnOpen('idle');
  // The router's track, then word practice: at most two track colors at once.
  const first = GAMES[nextGame(state.skillLog)].tag;
  const path = [cards[first], cards.detective, first === 'ORTHO' ? cards.DUAL : cards.ORTHO];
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
      {path.map((card) => (
        <TrackCard key={card.to} {...card} />
      ))}
      <Link to="/tracks" className={buttonClass('secondary')}>
        {t('All games', 'Lahat ng laro')}
      </Link>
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
