import { TRACKS, type Tag } from '../mock/skills';
import { useT } from './useT';

const SLUG: Record<Tag, string> = { PHON: 'sounds', ORTHO: 'words', RAN: 'names', DUAL: 'mix' };

/** The five things a child can pick: four tracks and Underline Detective (word colors). */
export function useTrackCards() {
  const t = useT();
  const about: Record<Tag, string> = {
    PHON: t('Play with sounds', 'Maglaro ng tunog'),
    ORTHO: t('Collect words', 'Mangolekta ng salita'),
    RAN: t('Naming warm-ups', 'Pampainit sa pagpapangalan'),
    DUAL: t('Sounds and a warm-up', 'Tunog at pampainit'),
  };
  const card = (tag: Tag) => ({
    to: `/tracks/${SLUG[tag]}`,
    tag,
    art: TRACKS[tag].art,
    title: t(TRACKS[tag].en, TRACKS[tag].fil),
    subtitle: about[tag],
  });
  return {
    PHON: card('PHON'),
    ORTHO: card('ORTHO'),
    RAN: card('RAN'),
    DUAL: card('DUAL'),
    detective: {
      to: '/play/underline',
      tag: 'ORTHO' as Tag,
      art: 'artDetective' as const,
      title: t('Underline Detective', 'Detektib ng Guhit'),
      subtitle: t('Find the marked word', 'Hanapin ang salitang may guhit'),
    },
  };
}
