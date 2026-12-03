import { LiveBuddy } from '../components/buddy/LiveBuddy';
import { useBuddyMood, useMoodOnOpen } from '../hooks/useBuddyMood';
import { AppIcon } from '../components/AppIcon';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useActivity } from '../app/useActivity';
import { useHint } from '../app/useBuddy';
import { useT } from '../app/useT';
import { AvatarTag } from '../components/AvatarTag';
import { Button } from '../components/Button';
import { buttonClass } from '../components/buttonClass';
import { HintBubble } from '../components/HintBubble';
import { NumberLine } from '../components/NumberLine';
import { PhraseChip } from '../components/PhraseChip';
import { Sheet } from '../components/Sheet';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { checkNumber } from '../lib/check';
import { avatarIcon } from '../mock/avatars';
import type { Friend } from '../mock/friends';
import { PHRASES, STICKERS } from '../mock/phrases';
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

/** Co-play with a mocked friend. Only preset phrases and stickers: there is no text input. */
function Game({ friend }: { friend: Friend }) {
  const t = useT();
  const navigate = useNavigate();
  const language = useStore((s) => s.language);
  const nickname = useStore((s) => s.nickname);
  const avatar = useStore((s) => s.avatar);
  const soundOn = useStore((s) => s.comfortSettings.soundOn);
  const blockFriend = useStore((s) => s.blockFriend);
  // Frozen at mount so finishing does not swap the question under the players.
  const [activity] = useState(useActivity('number'));
  const [value, setValue] = useState(() => Math.max(0, activity.target - 3));
  const [result, setResult] = useState<'open' | 'miss' | 'done'>('open');
  const [misses, setMisses] = useState(0);
  const [said, setSaid] = useState<{ mine: ReactNode; reply: string | null; turn: number } | null>(
    null,
  );
  const [panel, setPanel] = useState<'block' | 'report' | 'reported' | null>(null);
  useMoodOnOpen('idle');
  const hint = useHint(misses ? activity.id : '', misses);
  const question = t(
    `Together: where does ${activity.target} go?`,
    `Sabay tayo: saan ang ${activity.target}?`,
  );

  useEffect(() => {
    if (!said || said.reply !== null) return;
    const phrase = PHRASES[(said.turn + 1) % PHRASES.length];
    const timer = setTimeout(
      () => setSaid({ ...said, reply: language === 'fil' ? phrase.fil : phrase.en }),
      REPLY_MS,
    );
    return () => clearTimeout(timer);
  }, [said, language]);

  const say = (mine: ReactNode) => setSaid({ mine, reply: null, turn: (said?.turn ?? -1) + 1 });

  const check = () => {
    const correct = checkNumber(activity, value);
    useStore.getState().submitAnswer({ activityId: activity.id, skill: 'number', correct });
    setResult(correct ? 'done' : 'miss');
    if (correct) useBuddyMood.getState().setMood('cheering', { holdMs: 2000 });
    if (!correct) setMisses(misses + 1);
  };

  return (
    <>
      <TopBar title={t('Play together', 'Maglaro tayo')} />
      <div className="flex flex-wrap justify-between gap-2">
        <AvatarTag avatar={avatar} nickname={nickname} />
        <span className="bob inline-block">
          <AvatarTag avatar={friend.avatar} nickname={friend.nickname} />
        </span>
      </div>
      <div className="flex justify-center">
        <LiveBuddy size="md" />
      </div>
      <h2 className="m-0">{question}</h2>
      <TTSButton
        text={question}
        lang={language}
        soundOn={soundOn}
        label={t('Hear it', 'Pakinggan')}
        fallbackNote={t('No voice right now. Read along:', 'Walang boses ngayon. Sabayan:')}
      />
      <NumberLine
        value={value}
        label={question}
        marker={avatarIcon(friend.avatar)}
        onChange={(v) => {
          setValue(v);
          if (result === 'miss') setResult('open');
        }}
      />
      {result === 'miss' && <HintBubble text={hint} thinkingLabel={t('Thinking', 'Nag-iisip')} />}
      {result === 'done' ? (
        <>
          <p role="status" className="rise m-0 rounded-card border-2 border-success p-4 font-bold">
            <AppIcon name="celebrate" decorative />{' '}
            {t('You did it together!', 'Nagawa ninyo nang sabay!')}
          </p>
          <Link to="/team-quest" className={buttonClass()}>
            {t('See the team quest', 'Tingnan ang misyon')}
          </Link>
        </>
      ) : (
        <Button onClick={check}>{t('Check', 'Tingnan')}</Button>
      )}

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
    </>
  );
}
