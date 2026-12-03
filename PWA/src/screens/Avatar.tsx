import { AppIcon } from '../components/AppIcon';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { Choice } from '../components/Choice';
import { TopBar } from '../components/TopBar';
import { AVATARS, NICKNAMES } from '../mock/avatars';
import { useStore } from '../store/useStore';

const PAGE = 4;

export function Avatar() {
  const t = useT();
  const navigate = useNavigate();
  const { consent, avatar, nickname, language, languageMode, setLanguage, setProfile } = useStore();
  const [pickedAvatar, setAvatar] = useState(avatar);
  const [name, setName] = useState(nickname || NICKNAMES[0]);
  const [page, setPage] = useState(0);
  if (!consent) return <Navigate to="/grown-up" replace />;

  return (
    <>
      <TopBar title={t('This is me', 'Ako ito')} />
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 font-bold">{t('Pick a picture', 'Pumili ng larawan')}</legend>
        <div className="grid grid-cols-3 gap-2">
          {AVATARS.map((a) => (
            <Choice
              key={a.id}
              name="avatar"
              checked={pickedAvatar === a.id}
              onChange={() => setAvatar(a.id)}
            >
              <AppIcon
                name={a.icon}
                size={40}
                label={t(a.en, a.fil)}
                className={pickedAvatar === a.id ? 'bob' : ''}
              />
            </Choice>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 font-bold">{t('Pick a nickname', 'Pumili ng palayaw')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {NICKNAMES.slice(page * PAGE, (page + 1) * PAGE).map((n) => (
            <Choice key={n} name="nickname" checked={name === n} onChange={() => setName(n)}>
              {n}
            </Choice>
          ))}
        </div>
        <Button
          variant="secondary"
          className="mt-2 w-full"
          onClick={() => setPage((page + 1) % Math.ceil(NICKNAMES.length / PAGE))}
        >
          <AppIcon name="refresh" decorative />
          {t('More names', 'Iba pang pangalan')}
        </Button>
      </fieldset>
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 font-bold">{t('Language', 'Wika')}</legend>
        <div className="grid grid-cols-3 gap-2">
          <Choice
            name="language"
            checked={languageMode === 'en'}
            onChange={() => setLanguage('en')}
          >
            English
          </Choice>
          <Choice
            name="language"
            checked={languageMode === 'fil'}
            onChange={() => setLanguage('fil')}
          >
            Filipino
          </Choice>
          <Choice
            name="language"
            checked={languageMode === 'both'}
            onChange={() => setLanguage('both')}
          >
            {t('Both', 'Pareho')}
          </Choice>
        </div>
      </fieldset>
      <Button
        onClick={() => {
          setProfile({ avatar: pickedAvatar, nickname: name, language });
          navigate('/about-you');
        }}
      >
        {t('I am ready', 'Handa na ako')}
      </Button>
    </>
  );
}
