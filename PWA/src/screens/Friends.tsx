import { AppIcon } from '../components/AppIcon';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../app/useT';
import { AvatarTag } from '../components/AvatarTag';
import { Button } from '../components/Button';
import { buttonClass } from '../components/buttonClass';
import { Choice } from '../components/Choice';
import { TopBar } from '../components/TopBar';
import { DEMO_FRIEND_CODE } from '../mock/friends';
import { useStore } from '../store/useStore';

export function Friends() {
  const t = useT();
  const friends = useStore((s) => s.friends);
  const addFriend = useStore((s) => s.addFriend);
  const [code, setCode] = useState(DEMO_FRIEND_CODE);
  const [added, setAdded] = useState<boolean | null>(null);
  const [picked, setPicked] = useState('');
  const playable = friends.filter((f) => !f.waiting);
  const partner = playable.find((f) => f.id === picked) ?? playable[0];

  return (
    <>
      <TopBar title={t('Friends', 'Kaibigan')} />
      {friends.length === 0 && (
        <p className="m-0">{t('No friends here yet.', 'Wala pang kaibigan dito.')}</p>
      )}
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 font-bold">{t('Pick a play buddy', 'Pumili ng kalaro')}</legend>
        {playable.map((f) => (
          <Choice
            key={f.id}
            name="partner"
            checked={partner?.id === f.id}
            onChange={() => setPicked(f.id)}
          >
            <span className="flex-1 text-left">
              <AvatarTag
                avatar={f.avatar}
                nickname={f.nickname}
                note={`${t('Likes', 'Hilig')} ${t(f.interest.en, f.interest.fil)}`}
              />
            </span>
          </Choice>
        ))}
      </fieldset>
      {partner && (
        <Link to="/play/together" state={{ friendId: partner.id }} className={buttonClass()}>
          {t('Play together', 'Maglaro tayo')}
        </Link>
      )}
      {friends
        .filter((f) => f.waiting)
        .map((f) => (
          <div
            key={f.id}
            className="rise rounded-card border-[1.5px] border-dashed border-line p-3"
          >
            <AvatarTag
              avatar={f.avatar}
              nickname={f.nickname}
              note={t('Waiting for a grown-up', 'Naghihintay ng nakatatanda')}
            />
          </div>
        ))}
      <Link to="/team-quest" className={buttonClass('secondary')}>
        <AppIcon name="teamQuest" className="bob" decorative />
        {t('Team quest', 'Misyon ng tropa')}
      </Link>
      <form
        className="flex flex-col gap-2 rounded-card bg-surface p-4"
        onSubmit={(e) => {
          e.preventDefault();
          setAdded(addFriend(code));
        }}
      >
        <label htmlFor="code" className="font-bold">
          {t('Friend code', 'Code ng kaibigan')}
        </label>
        <input
          id="code"
          value={code}
          maxLength={7}
          autoComplete="off"
          onChange={(e) => {
            setCode(e.target.value);
            setAdded(null);
          }}
          className="min-h-14 w-full rounded-card border-[1.5px] border-ink-2 bg-bg px-4 text-2xl text-ink"
        />
        <p className="m-0 text-sm">
          {t(
            'A grown-up must approve new friends.',
            'Kailangang aprubahan ng nakatatanda ang bagong kaibigan.',
          )}
        </p>
        <Button type="submit" variant="secondary" className="bg-bg">
          {t('Add friend', 'Idagdag')}
        </Button>
        <p role="status" className="m-0 empty:hidden">
          {added === true && t('Sent to a grown-up!', 'Naipadala sa nakatatanda!')}
          {added === false &&
            t('Let us check that code again.', 'Tingnan natin ulit ang code na iyan.')}
        </p>
      </form>
    </>
  );
}
