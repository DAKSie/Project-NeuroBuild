import { AppIcon } from '../components/AppIcon';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSuggestion } from '../app/useBuddy';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { HintBubble } from '../components/HintBubble';
import { TopBar } from '../components/TopBar';
import { SKILLS } from '../mock/activities';

export function Buddy() {
  const t = useT();
  const navigate = useNavigate();
  const [skip, setSkip] = useState(0);
  const idea = useSuggestion(skip);
  return (
    <>
      <TopBar title={t('Your buddy', 'Kaibigan mo')} />
      <HintBubble text={idea?.message ?? null} thinkingLabel={t('Thinking', 'Nag-iisip')} />
      {idea && (
        <p className="rise m-0 flex items-center gap-4 rounded-card bg-surface p-4 text-2xl font-bold">
          <AppIcon name={SKILLS[idea.skill].icon} size={44} className="bob" decorative />
          {t(SKILLS[idea.skill].en, SKILLS[idea.skill].fil)}
        </p>
      )}
      <Button
        className="mt-auto"
        disabled={!idea}
        onClick={() =>
          idea &&
          navigate(`${SKILLS[idea.skill].path}?id=${idea.activityId}`, {
            state: { fromBuddy: true },
          })
        }
      >
        {t("Yes, let's go", 'Sige, tara')}
      </Button>
      <Button variant="secondary" disabled={!idea} onClick={() => setSkip(skip + 1)}>
        {t('Pick something else', 'Iba naman')}
      </Button>
    </>
  );
}
