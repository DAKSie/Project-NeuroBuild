import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useHint } from '../app/useBuddy';
import { useT } from '../app/useT';
import { AppIcon } from '../components/AppIcon';
import { AvatarTag } from '../components/AvatarTag';
import { LiveBuddy } from '../components/buddy/LiveBuddy';
import { Button } from '../components/Button';
import { buttonClass } from '../components/buttonClass';
import { HintBubble } from '../components/HintBubble';
import { PhraseChip } from '../components/PhraseChip';
import { Sheet } from '../components/Sheet';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { useBuddyMood, useMoodOnOpen } from '../hooks/useBuddyMood';
import type { Friend } from '../mock/friends';
import { PHRASES, STICKERS } from '../mock/phrases';
import { BUILD_WORDS } from '../mock/underline';
import { useStore } from '../store/useStore';

const REPLY_MS = 900;
const REASONS = [
  { en: 'Something felt unkind', fil: 'May hindi mabait' },
  { en: 'I felt uncomfortable', fil: 'Hindi ako komportable' },
  { en: 'Something else', fil: 'Iba pa' },
];

export function PlayTogether() {
  const friends = useStore((s) => s.friends).filter((f) => !f.waiting);
  const asked = (useLocation().state as { friendId?: string } | null)?.friendId;
  const friend = asked ? friends.find((f) => f.id === asked) : friends[0];
  return friend ? <Game friend={friend} /> : <Navigate to="/friends" replace />;
}

/** Two players build one word, taking turns. Only preset phrases and stickers: no text input. */
function Game({ friend }: { friend: Friend }) {
  const t = useT();
  const navigate = useNavigate();
  const nickname = useStore((s) => s.nickname);
  const avatar = useStore((s) => s.avatar);
  const blockFriend = useStore((s) => s.blockFriend);
  // Frozen at mount so finishing does not swap the word under the players.
  const [round] = useState(() => {
    const s = useStore.getState();
    const pool = BUILD_WORDS[s.language];
    return {
      lang: s.language,
      ...(pool.find((w) => !s.completedActivities.includes(w.id)) ?? pool[0]),
    };
  });
  const letters = [...round.word];
  const [filled, setFilled] = useState(0);
  const [misses, setMisses] = useState(0);
  const [missed, setMissed] = useState(false);
  const [said, setSaid] = useState<{ mine: ReactNode; reply: string | null; turn: number } | null>(
    null,
  );
  const [panel, setPanel] = useState<'block' | 'report' | 'reported' | null>(null);
  useMoodOnOpen('idle');
  const hint = useHint(misses ? round.id : '', misses);
  const done = filled === letters.length;
  const friendsTurn = !done && filled % 2 === 1;
  const question = t('Build the word together.', 'Buuin ang salita nang sabay.');

  const place = () => {
    setMissed(false);
    setFilled(filled + 1);
    if (filled + 1 < letters.length) return;
    const s = useStore.getState();
    s.submitAnswer({ activityId: round.id, skill: 'reading', correct: true });
    useBuddyMood.getState().setMood('cheering', { holdMs: 2000 });
  };

  useEffect(() => {
    if (!friendsTurn) return;
    const timer = setTimeout(place, REPLY_MS);
    return () => clearTimeout(timer);
    // Only a change of turn starts the friend's move; chatting must not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filled, friendsTurn]);

  useEffect(() => {
    if (!said || said.reply !== null) return;
    const phrase = PHRASES[(said.turn + 1) % PHRASES.length];
    const timer = setTimeout(
      () => setSaid({ ...said, reply: round.lang === 'fil' ? phrase.fil : phrase.en }),
      REPLY_MS,
    );
    return () => clearTimeout(timer);
  }, [said, round.lang]);

  const say = (mine: ReactNode) => setSaid({ mine, reply: null, turn: (said?.turn ?? -1) + 1 });

  const pick = (letter: string) => {
    if (letter === letters[filled]) return place();
    if (!misses) {
      useStore.getState().submitAnswer({ activityId: round.id, skill: 'reading', correct: false });
    }
    setMisses(misses + 1);
    setMissed(true);
  };

  return (
    <div className="contents" data-track="ORTHO">
      <TopBar title={t('Play together', 'Maglaro tayo')} />
      <div className="flex flex-wrap justify-between gap-2">
        <AvatarTag avatar={avatar} nickname={nickname} />
        <span className="bob inline-block">
          <AvatarTag avatar={friend.avatar} nickname={friend.nickname} />
        </span>
      </div>
      <div className="flex items-center justify-center gap-4">
        <LiveBuddy size="md" />
        <span className="illustration">
          <AppIcon name={round.icon} size={72} label={round.word} />
        </span>
      </div>
      <h2 className="m-0 text-center">{question}</h2>
      <TTSButton text={round.word} lang={round.lang} label={t('Hear it', 'Pakinggan')} />
      <ol
        aria-label={t('The word', 'Ang salita')}
        className="m-0 flex list-none justify-center gap-1 rounded-card bg-(--track-tint) p-3"
      >
        {letters.map((letter, i) => (
          <li
            key={i}
            className={`grid size-14 place-items-center rounded-lg border-2 bg-bg text-3xl ${i < filled ? 'border-solid border-ink' : 'border-dashed border-ink-2'}`}
          >
            {i < filled ? letter : ''}
          </li>
        ))}
      </ol>
      {done ? (
        <>
          <p role="status" className="rise m-0 rounded-card border-2 border-success p-4 font-bold">
            <AppIcon name="done" decorative />{' '}
            {t('You did it together!', 'Nagawa ninyo nang sabay!')}
          </p>
          <Link to="/team-quest" className={buttonClass()}>
            {t('See the team quest', 'Tingnan ang misyon')}
          </Link>
        </>
      ) : (
        <>
          <p role="status" className="m-0 text-center font-bold">
            {friendsTurn
              ? `${friend.nickname}: ${t('my turn', 'ako naman')}`
              : t('Your turn: tap a letter', 'Ikaw naman: pumili ng letra')}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {letters
              .slice(filled)
              .sort()
              .map((letter, i) => (
                <Button
                  key={`${filled}-${i}`}
                  variant="secondary"
                  className="px-4 text-3xl"
                  disabled={friendsTurn}
                  onClick={() => pick(letter)}
                >
                  {letter}
                </Button>
              ))}
          </div>
        </>
      )}
      {missed && <HintBubble text={hint} thinkingLabel={t('Thinking', 'Nag-iisip')} />}

      <section aria-label={t('Say something', 'Magsabi')} className="flex flex-col gap-2">
        <div role="status" className="flex flex-col gap-1 empty:hidden">
          {said && (
            <p className="m-0">
              <strong>{t('You', 'Ikaw')}:</strong> {said.mine}
            </p>
          )}
          {said?.reply && (
            <p className="rise m-0">
              <strong>{friend.nickname}:</strong> {said.reply}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {PHRASES.map((p) => (
            <PhraseChip key={p.id} onClick={() => say(t(p.en, p.fil))}>
              {t(p.en, p.fil)}
            </PhraseChip>
          ))}
          {STICKERS.map((s) => (
            <PhraseChip
              key={s.id}
              onClick={() => say(<AppIcon name={s.icon} label={t(s.en, s.fil)} />)}
            >
              <AppIcon name={s.icon} size={32} label={t(s.en, s.fil)} />
            </PhraseChip>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => setPanel('block')}>
          <AppIcon name="block" decorative />
          {t('Block', 'I-block')}
        </Button>
        <Button variant="secondary" onClick={() => setPanel('report')}>
          <AppIcon name="report" decorative />
          {t('Report', 'Isumbong')}
        </Button>
      </div>

      {panel && (
        <Sheet
          label={panel === 'block' ? t('Block', 'I-block') : t('Report', 'Isumbong')}
          onClose={() => setPanel(null)}
        >
          {panel === 'block' && (
            <>
              <h2 className="m-0">
                {t('Block', 'I-block si')} {friend.nickname}?
              </h2>
              <Button
                onClick={() => {
                  navigate('/friends', { replace: true });
                  blockFriend(friend.id);
                }}
              >
                {t('Yes, block', 'Oo, i-block')}
              </Button>
            </>
          )}
          {panel === 'report' && (
            <>
              <h2 className="m-0">{t('What happened?', 'Ano ang nangyari?')}</h2>
              {REASONS.map((r) => (
                <Button key={r.en} variant="secondary" onClick={() => setPanel('reported')}>
                  {t(r.en, r.fil)}
                </Button>
              ))}
            </>
          )}
          {panel === 'reported' && (
            <p role="status" className="m-0">
              {t(
                'Thank you for telling. A grown-up will look at it.',
                'Salamat sa pagsabi. Titingnan ito ng nakatatanda.',
              )}
            </p>
          )}
          <Button variant="secondary" onClick={() => setPanel(null)}>
            {t('Close', 'Isara')}
          </Button>
        </Sheet>
      )}
    </div>
  );
}
