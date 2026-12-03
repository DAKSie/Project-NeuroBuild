import { LiveBuddy } from '../components/buddy/LiveBuddy';
import { BUDDY_NAME } from '../config/buddy';
import { AppIcon } from '../components/AppIcon';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBuddyLine, useSuggestion } from '../app/useBuddy';
import { useT } from '../app/useT';
import { Button } from '../components/Button';
import { HintBubble } from '../components/HintBubble';
import { TopBar } from '../components/TopBar';

export function BuddyScreen() {
  const t = useT();
  const navigate = useNavigate();
  const [skip, setSkip] = useState(0);
  const idea = useSuggestion(skip);
  useBuddyLine(idea?.message ?? null);
  return (
    <>
      <TopBar title={BUDDY_NAME} />
      <div className="flex justify-center">
        <LiveBuddy />
      </div>
      <HintBubble text={idea?.message ?? null} thinkingLabel={t('Thinking', 'Nag-iisip')} />
      {idea && (
        <p className="rise m-0 flex items-center gap-4 rounded-card bg-surface p-4 text-2xl font-bold">
          <AppIcon name={idea.icon} size={44} className="bob" decorative />
          {idea.title}
        </p>
      )}
      <Button
        className="mt-auto"
        disabled={!idea}
        onClick={() => idea && navigate(idea.path, { state: { fromBuddy: true } })}
      >
        {t("Yes, let's go", 'Sige, tara')}
      </Button>
      <Button variant="secondary" disabled={!idea} onClick={() => setSkip(skip + 1)}>
        {t('Pick something else', 'Iba naman')}
      </Button>
    </>
  );
}
