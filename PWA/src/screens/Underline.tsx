import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import type { FeedbackState, PlayState } from '../app/useActivity';
import { say } from '../app/useBuddy';
import { useT } from '../app/useT';
import { ActivityText } from '../components/ActivityText';
import { AppIcon } from '../components/AppIcon';
import { HintBuddy } from '../components/buddy/LiveBuddy';
import { Button } from '../components/Button';
import { LevelRow } from '../components/LevelRow';
import { TopBar } from '../components/TopBar';
import { TTSButton } from '../components/TTSButton';
import { useMoodOnOpen } from '../hooks/useBuddyMood';
import { getActivityFont } from '../lib/activityFont';
import { checkSpelling, normalizeWord, type Spelling } from '../lib/check';
import { syllables } from '../lib/syllables';
import { findSentence, pickSentence, type Sentence } from '../mock/underline';
import { levelFor, themeOf, trackBand, useStore } from '../store/useStore';

export function Underline() {
  const asked = findSentence(useSearchParams()[0].get('id') ?? '');
  const language = useStore((s) => s.language);
  // Chosen once, so finishing does not swap the sentence under the child.
  const [first] = useState(() => {
    const s = useStore.getState();
    return pickSentence(s.language, trackBand(s, 'ORTHO'), themeOf(s), s.completedActivities);
  });
  const item = asked?.language === language ? asked : first;
  return <Detective key={item.id} item={item} />;
}

/** The right letters plus a few extra ones, in alphabet order. */
export function tilesFor(word: string) {
  const letters = [...normalizeWord(word)];
  const extra = [...'bdpqmnaeiou'].filter((c) => !letters.includes(c)).slice(0, 3);
  return [...letters, ...extra].sort();
}

function Detective({ item }: { item: Sentence }) {
  const t = useT();
  const navigate = useNavigate();
  const play = useLocation().state as PlayState | null;
  const level = useStore((s) => levelFor(s, 'reading', item.id));
  const mode = item.difficulty <= 3 ? 'copy' : 'recall';
  const [hidden, setHidden] = useState(false);
  const [peeked, setPeeked] = useState(false);
  const [typed, setTyped] = useState('');
  const [tiles, setTiles] = useState(false);
  const [tries, setTries] = useState(0);
  const [feedback, setFeedback] = useState<Spelling | null>(null);
  const [started] = useState(() => Date.now());
  useMoodOnOpen('idle');
  const question = t('Which word has the line under it?', 'Aling salita ang may guhit sa ilalim?');
  const slowly = syllables(item.target).join('. ');
  // After three tries from memory, the sentence comes back to copy.
  const showAgain = mode === 'recall' && tries >= 3;
  const visible = !hidden || showAgain;
  const writing = mode === 'copy' || hidden || showAgain;

  const check = () => {
    const s = useStore.getState();
    const result = checkSpelling(typed, item.target);
    s.logUnderline({
      typed,
      target: item.target,
      distance: result.distance,
      errorType: result.errorType,
      hintsUsed: Math.min(tries, 3),
      mode,
      difficulty: item.difficulty,
    });
    const correct = result.result === 'correct';
    if (!correct) {
      setFeedback(result);
      if (result.result === 'miss') s.tryTrack('ORTHO', 'hardMiss');
      // Effort XP for the first try, however it went.
      if (tries === 0) s.submitAnswer({ activityId: item.id, skill: 'reading', correct: false });
      if (tries === 0) say(slowly);
      if (tries >= 2) setTiles(true);
      setTries(tries + 1);
      return;
    }
    const helped = peeked || showAgain;
    if (!tries && !helped) s.tryTrack('ORTHO', 'success');
    s.logPractice({
      tag: 'ORTHO',
      kind: 'underline',
      activityId: item.id,
      correct: true,
      responseTimeMs: Date.now() - started,
      hintsUsed: Math.min(tries, 3),
      level,
    });
    const xp = s.submitAnswer({
      activityId: item.id,
      skill: 'reading',
      correct: true,
      effortOnly: helped,
    });
    const state: FeedbackState = {
      activityId: item.id,
      retryPath: `/play/underline?id=${item.id}`,
      xp,
      misses: tries,
      fromBuddy: play?.fromBuddy,
    };
    navigate('/feedback/correct', { state, replace: true });
    s.alternateLanguage();
  };

  return (
    <div className="contents" data-track="ORTHO">
      <TopBar title={t('Underline Detective', 'Detektib ng Guhit')} />
      <HintBuddy activityId={item.id} />
      <LevelRow skill="reading" activityId={item.id} />
      <h2 className="m-0 text-center text-balance">{question}</h2>
      <div className={`transition-opacity duration-500 ${visible ? '' : 'invisible opacity-0'}`}>
        <ActivityText text={item.sentence} level={level}>
          {item.before}
          <span className="detective-word">{item.target}</span>
          {item.after}
        </ActivityText>
      </div>
      <div className="flex flex-col gap-2">
        <TTSButton
          text={item.sentence}
          lang={item.language}
          audioId={item.id}
          label={t('Hear it', 'Pakinggan')}
        />
        <TTSButton
          text={slowly}
          lang={item.language}
          audioId={item.id}
          slow
          label={t('Word slowly', 'Dahan-dahan')}
        />
      </div>
      {!writing ? (
        <Button onClick={() => setHidden(true)}>{t('Ready', 'Handa na')}</Button>
      ) : (
        <>
          <input
            aria-label={t('Type the word', 'I-type ang salita')}
            value={typed}
            readOnly={tiles}
            inputMode={tiles ? 'none' : 'text'}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && typed && check()}
            className="min-h-16 w-full rounded-card border-2 border-ink-2 bg-bg px-4 text-center text-ink"
            style={getActivityFont(level)}
          />
          {tiles && (
            <div className="flex flex-wrap justify-center gap-2">
              {tilesFor(item.target).map((letter, i) => (
                <Button
                  key={i}
                  variant="secondary"
                  className="px-4 text-2xl"
                  onClick={() => setTyped(typed + letter)}
                >
                  {letter}
                </Button>
              ))}
              <Button
                variant="secondary"
                aria-label={t('Erase a letter', 'Burahin ang letra')}
                onClick={() => setTyped(typed.slice(0, -1))}
              >
                <AppIcon name="erase" decorative />
              </Button>
            </div>
          )}
          {feedback && (
            <div role="status" className="rise flex flex-col items-center gap-2 text-center">
              <p className="m-0 flex items-center gap-2 font-bold">
                <AppIcon name="retry" decorative />
                {feedback.result === 'near'
                  ? t('Almost! Check the letters', 'Malapit na! Suriin ang mga letra')
                  : t('Good try! Listen once more', 'Magandang subok! Pakinggan ulit')}
              </p>
              {/* Shape, not color: solid boxes match, dotted ones need another look. */}
              <p className="m-0 flex flex-wrap justify-center gap-1">
                {feedback.marks.map((m, i) => (
                  <span
                    key={i}
                    data-same={m.same}
                    className={`grid size-12 place-items-center rounded-lg border-2 border-ink text-2xl ${m.same ? 'border-solid bg-surface' : 'border-dotted border-4'}`}
                  >
                    {m.ch}
                  </span>
                ))}
              </p>
              {tries >= 2 && (
                <p className="m-0">
                  {t('It starts with', 'Nagsisimula sa')} <strong>{item.target[0]}</strong>
                </p>
              )}
              {showAgain && (
                <p className="m-0">
                  {t(
                    'Here is the sentence. Copy the word.',
                    'Heto ang pangungusap. Kopyahin ang salita.',
                  )}
                </p>
              )}
            </div>
          )}
          <Button disabled={!typed} onClick={check}>
            {t('Check', 'Tingnan')}
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setTiles(!tiles);
                setTyped('');
              }}
            >
              {tiles
                ? t('Use keyboard', 'Gamitin ang keyboard')
                : t('Use letter tiles', 'Mga letrang tile')}
            </Button>
            {mode === 'recall' && !showAgain && (
              <Button
                variant="secondary"
                onClick={() => {
                  setHidden(false);
                  setPeeked(true);
                }}
              >
                {t('Peek again', 'Silipin ulit')}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
