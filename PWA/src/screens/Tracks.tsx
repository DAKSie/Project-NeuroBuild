import { Navigate, useParams } from 'react-router-dom';
import { useT } from '../app/useT';
import { ActivityCard } from '../components/ActivityCard';
import { TopBar } from '../components/TopBar';
import { GAMES, TRACKS, type Kind, type Tag } from '../mock/skills';
import { useStore } from '../store/useStore';

const SLUGS: Record<string, Tag> = { sounds: 'PHON', words: 'ORTHO', names: 'RAN', mix: 'DUAL' };

export function Tracks() {
  const t = useT();
  return (
    <>
      <TopBar title={t('Practice tracks', 'Mga landas ng ensayo')} />
      {Object.entries(SLUGS).map(([slug, tag]) => (
        <ActivityCard
          key={slug}
          to={`/tracks/${slug}`}
          icon={TRACKS[tag].icon}
          title={t(TRACKS[tag].en, TRACKS[tag].fil)}
          subtitle={t('Pick a game', 'Pumili ng laro')}
        />
      ))}
    </>
  );
}

export function Track() {
  const t = useT();
  const tag = SLUGS[useParams().track ?? ''];
  const wall = useStore((s) => s.wall);
  if (!tag) return <Navigate to="/tracks" replace />;
  return (
    <>
      <TopBar title={t(TRACKS[tag].en, TRACKS[tag].fil)} />
      {(Object.keys(GAMES) as Kind[])
        .filter((kind) => GAMES[kind].tag === tag)
        .map((kind) => (
          <ActivityCard
            key={kind}
            to={`/play/skill/${kind}`}
            icon={TRACKS[tag].icon}
            title={t(GAMES[kind].en, GAMES[kind].fil)}
            subtitle={t('Play', 'Laruin')}
          />
        ))}
      {tag === 'ORTHO' && wall.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="m-0">{t('My word shelf', 'Istante ng salita ko')}</h2>
          <p className="m-0 flex flex-wrap gap-2">
            {wall.map((w) => (
              <span key={w} className="rounded-lg border-2 border-xp px-3 py-1">
                {w}
              </span>
            ))}
          </p>
        </section>
      )}
    </>
  );
}
