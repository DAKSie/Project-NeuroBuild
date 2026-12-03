import { Navigate, useParams } from 'react-router-dom';
import { useT } from '../app/useT';
import { ActivityCard } from '../components/ActivityCard';
import { TopBar } from '../components/TopBar';
import { TrackCard } from '../components/TrackCard';
import { useTrackCards } from '../app/useTrackCards';
import { GAMES, TRACKS, type Kind, type Tag } from '../mock/skills';
import { useStore } from '../store/useStore';

const SLUGS: Record<string, Tag> = { sounds: 'PHON', words: 'ORTHO', names: 'RAN', mix: 'DUAL' };

export function Tracks() {
  const t = useT();
  const cards = useTrackCards();
  return (
    <>
      <TopBar title={t('Games', 'Mga laro')} />
      {(['PHON', 'ORTHO', 'RAN', 'DUAL', 'detective'] as const).map((key) => (
        <TrackCard key={key} {...cards[key]} />
      ))}
      <ActivityCard
        to="/play/reading"
        icon="artStory"
        title={t('Story time', 'Kuwentuhan')}
        subtitle={t('Read a tiny story', 'Magbasa ng munting kuwento')}
      />
    </>
  );
}

export function Track() {
  const t = useT();
  const tag = SLUGS[useParams().track ?? ''];
  const wall = useStore((s) => s.wall);
  if (!tag) return <Navigate to="/tracks" replace />;
  return (
    <div className="contents" data-track={tag}>
      <TopBar title={t(TRACKS[tag].en, TRACKS[tag].fil)} />
      {(Object.keys(GAMES) as Kind[])
        .filter((kind) => GAMES[kind].tag === tag)
        .map((kind) => (
          <TrackCard
            key={kind}
            to={`/play/skill/${kind}`}
            tag={tag}
            art={TRACKS[tag].art}
            title={t(GAMES[kind].en, GAMES[kind].fil)}
            subtitle={t('Play', 'Laruin')}
          />
        ))}
      {tag === 'ORTHO' && wall.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="m-0">{t('My word shelf', 'Istante ng salita ko')}</h2>
          <p className="m-0 flex flex-wrap gap-2">
            {wall.map((w) => (
              <span
                key={w}
                className="rounded-lg border-2 border-(--track) bg-(--track-tint) px-3 py-1"
              >
                {w}
              </span>
            ))}
          </p>
        </section>
      )}
    </div>
  );
}
