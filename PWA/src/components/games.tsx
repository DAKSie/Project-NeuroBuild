/** The practice games. Each shows one task and reports once through `onDone`. */
import { useEffect, useState } from 'react';
import { useT } from '../app/useT';
import { getActivityFont, type Level } from '../lib/activityFont';
import { play } from '../lib/voice';
import type { Lang } from '../lib/tts';
import type { Option, PatternWord, SkillItem } from '../mock/skills';
import { useStore } from '../store/useStore';
import { ActivityText } from './ActivityText';
import { AppIcon } from './AppIcon';
import { Button } from './Button';
import { MicButton } from './MicButton';
import { ProgressBar } from './ProgressBar';

export interface GameProps {
  item: SkillItem;
  level: Level;
  onDone: (correct: boolean) => void;
}

const useSay = (item: SkillItem) => {
  const soundOn = useStore((s) => s.comfortSettings.soundOn);
  return (text: string) => void (soundOn && play(text, item.language));
};

/** Three equal, centered answer buttons. */
function Answers({
  options,
  level,
  onPick,
}: {
  options: Option[];
  level: Level;
  onPick: (text: string) => void;
}) {
  return (
    <div className="grid auto-rows-fr gap-2">
      {options.map((o) => (
        <Button
          key={o.text}
          variant="secondary"
          className="min-h-20 w-full text-center"
          style={getActivityFont(level)}
          onClick={() => onPick(o.text)}
        >
          {o.icon && <AppIcon name={o.icon} size={44} decorative />}
          {o.text}
        </Button>
      ))}
    </div>
  );
}

const stretch = (word: string) => word.replace(/[aeiou]/i, (v) => v.repeat(4));

function Rhyme({ item, level, onDone }: GameProps) {
  const say = useSay(item);
  return (
    <>
      <ActivityText text={item.prompt} level={level} />
      <AppIcon name={item.icon} size={72} className="self-center" label={item.ttsText} />
      <Answers
        options={item.options}
        level={level}
        onPick={(picked) => {
          // On a miss the buddy says both words slowly, stretching the ending.
          if (picked !== item.answer) {
            // Spoken after the screen changes, which stops any earlier speech.
            setTimeout(() => say(`${stretch(item.ttsText)}. ${stretch(picked)}.`), 300);
          }
          onDone(picked === item.answer);
        }}
      />
    </>
  );
}

/** Slide (drag or arrow keys) until the tiles touch, then hear the word. */
function Joiner({ item, level, onJoined }: GameProps & { onJoined: () => void }) {
  const t = useT();
  const say = useSay(item);
  const [pushed, setPushed] = useState(0);
  return (
    <>
      <div
        className="flex min-h-32 items-center justify-center rounded-card bg-surface p-4"
        style={{ gap: `${(100 - pushed) / 50}rem` }}
      >
        {item.sounds?.map((s, i) => (
          <span
            key={i}
            className="rounded-lg border-2 border-ink bg-bg px-3 py-2 text-center"
            style={getActivityFont(level)}
          >
            {s}
          </span>
        ))}
      </div>
      <input
        type="range"
        className="h-14 w-full accent-ink"
        aria-label={t('Push the sounds together', 'Pagdikitin ang mga tunog')}
        value={pushed}
        onChange={(e) => {
          const next = Number(e.target.value);
          setPushed(next);
          if (next === 100) {
            say(item.answer);
            onJoined();
          }
        }}
      />
    </>
  );
}

function Blend(props: GameProps) {
  const [joined, setJoined] = useState(false);
  return (
    <>
      <ActivityText text={props.item.prompt} level={props.level} />
      <Joiner {...props} onJoined={() => setJoined(true)} />
      {joined && (
        <Answers
          options={props.item.options}
          level={props.level}
          onPick={(p) => props.onDone(p === props.item.answer)}
        />
      )}
    </>
  );
}

function Chop({ item, level, onDone }: GameProps) {
  const t = useT();
  const say = useSay(item);
  const [coins, setCoins] = useState(0);
  const [removed, setRemoved] = useState(false);
  const counted = String(coins) === item.answer;
  return (
    <>
      <ActivityText text={removed ? (item.rest ?? '') : item.prompt} level={level} />
      <div
        role="status"
        aria-label={`${coins} ${t('coins', 'barya')}`}
        className="flex min-h-20 flex-wrap items-center justify-center gap-2"
      >
        {Array.from({ length: coins }, (_, i) => (
          <AppIcon
            key={i}
            name="coin"
            size={56}
            decorative
            className={`pop ${removed && i === 0 ? 'opacity-20' : ''}`}
          />
        ))}
      </div>
      {removed ? (
        <Button onClick={() => onDone(true)}>{t('Done', 'Tapos na')}</Button>
      ) : (
        <>
          <Button variant="secondary" onClick={() => setCoins((coins % 6) + 1)}>
            <AppIcon name="coin" decorative />
            {t('Tap a coin', 'Maglagay ng barya')}
          </Button>
          <Button
            disabled={!coins}
            onClick={() => {
              if (!counted) return onDone(false);
              say(item.rest ?? '');
              setRemoved(true);
            }}
          >
            {t('Take away the first one', 'Alisin ang una')}
          </Button>
        </>
      )}
    </>
  );
}

function Flash({ item, level, onDone }: GameProps) {
  const t = useT();
  const ms = useStore((s) => s.comfortSettings.flashMs ?? 1500);
  const [state, setState] = useState<'ready' | 'showing' | 'find'>('ready');
  useEffect(() => {
    if (state !== 'showing') return;
    const hide = setTimeout(() => setState('find'), ms);
    return () => clearTimeout(hide);
  }, [state, ms]);
  return (
    <>
      <ActivityText text={state === 'showing' ? item.answer : item.prompt} level={level} />
      {state === 'ready' && (
        <Button onClick={() => setState('showing')}>{t('Show the word', 'Ipakita')}</Button>
      )}
      {state === 'find' && (
        <Answers options={item.options} level={level} onPick={(p) => onDone(p === item.answer)} />
      )}
    </>
  );
}

function Looks({ item, level, onDone }: GameProps) {
  return (
    <>
      <ActivityText text={item.prompt} level={level} />
      <Answers options={item.options} level={level} onPick={(p) => onDone(p === item.answer)} />
    </>
  );
}

function Hunt({
  words,
  level,
  onDone,
}: {
  words: PatternWord[];
  level: Level;
  onDone: (correct: boolean) => void;
}) {
  const t = useT();
  const [shelf, setShelf] = useState<string[]>([]);
  const word = words[shelf.length];
  return (
    <>
      {word && (
        <div className="flex min-h-32 items-center justify-center gap-1 rounded-card bg-surface p-4">
          {word.parts.map((part, i) => (
            <Button
              key={`${shelf.length}-${i}`}
              variant="secondary"
              className="bg-bg px-4"
              style={getActivityFont(level)}
              onClick={() => {
                if (i !== word.at) return onDone(false);
                const full = word.parts.join('');
                useStore.getState().keepWord(full);
                setShelf([...shelf, full]);
                if (shelf.length + 1 === words.length) onDone(true);
              }}
            >
              {part}
            </Button>
          ))}
        </div>
      )}
      <p role="status" className="m-0 flex flex-wrap justify-center gap-2">
        <span className="sr-only">{t('Word Wall', 'Dingding ng Salita')}: </span>
        {shelf.map((w) => (
          <span key={w} className="pop rounded-lg border-2 border-xp px-3 py-1">
            {w}
          </span>
        ))}
      </p>
    </>
  );
}

function Pattern({ item, level, onDone }: GameProps) {
  return (
    <>
      <ActivityText text={item.prompt} level={level} />
      <Hunt words={item.words ?? []} level={level} onDone={onDone} />
    </>
  );
}

/** Name each one in turn. Progress counts up; nothing counts down. */
function Row({
  row,
  level,
  lang,
  onDone,
}: {
  lang: Lang;
  row: Option[];
  level: Level;
  onDone: (correct: boolean) => void;
}) {
  const t = useT();
  // Two lines of the same items.
  const all = [...row, ...row.slice().reverse()];
  const [at, setAt] = useState(0);
  return (
    <>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${row.length}, 1fr)` }}>
        {all.map((o, i) => {
          const face = o.icon ? (
            <AppIcon name={o.icon} size={36} label={o.text} />
          ) : (
            <span style={getActivityFont(level)}>{o.text}</span>
          );
          const box = 'grid min-h-16 place-items-center rounded-lg border-2 text-center';
          return i === at ? (
            <button
              key={i}
              type="button"
              className={`${box} border-ink bg-surface p-0 border-4`}
              onClick={() => {
                setAt(at + 1);
                if (at + 1 === all.length) onDone(true);
              }}
            >
              {face}
            </button>
          ) : (
            <span key={i} className={`${box} ${i < at ? 'border-success' : 'border-line'}`}>
              {face}
            </span>
          );
        })}
      </div>
      <ProgressBar value={at} max={all.length} label={t('Your warm-up', 'Pampainit mo')} />
      <MicButton text={row.map((o) => o.text).join(', ')} lang={lang} withBuddy />
    </>
  );
}

function Naming({ item, level, onDone }: GameProps) {
  return (
    <>
      <ActivityText text={item.prompt} level={level} />
      <Row row={item.row ?? []} level={level} lang={item.language} onDone={onDone} />
    </>
  );
}

function Trail({ item, level, onDone }: GameProps) {
  const t = useT();
  const path = item.row ?? [];
  const [step, setStep] = useState(0);
  const rounds = 2;
  const total = path.length * rounds;
  return (
    <>
      <ActivityText text={item.prompt} level={level} />
      <ol className="m-0 flex list-none justify-center gap-1 p-0">
        {path.map((p, i) => (
          <li
            key={i}
            aria-current={i === step % path.length ? 'step' : undefined}
            className={`rounded-lg border-2 px-2 py-1 ${i === step % path.length ? 'border-ink bg-surface border-4' : 'border-line'}`}
            style={getActivityFont(level)}
          >
            {p.text}
          </li>
        ))}
      </ol>
      <ProgressBar value={step} max={total} label={t('Your warm-up', 'Pampainit mo')} />
      <Answers
        options={item.options}
        level={level}
        onPick={(picked) => {
          if (picked !== path[step % path.length].text) return;
          setStep(step + 1);
          if (step + 1 === total) onDone(true);
        }}
      />
    </>
  );
}

/** One sound step, one letter-pattern step, one speed step. */
function BlendRace(props: GameProps) {
  const t = useT();
  const { item, level, onDone } = props;
  const [step, setStep] = useState<'join' | 'pick' | 'spot' | 'race'>('join');
  return (
    <>
      <ActivityText text={item.prompt} level={level} />
      {(step === 'join' || step === 'pick') && (
        <Joiner {...props} onJoined={() => setStep('pick')} />
      )}
      {step === 'pick' && (
        <Answers
          options={item.options}
          level={level}
          onPick={(p) => (p === item.answer ? setStep('spot') : onDone(false))}
        />
      )}
      {step === 'spot' && (
        <>
          <p className="m-0 text-center">
            {t('Tap the part that repeats.', 'Pindutin ang bahaging umuulit.')}
          </p>
          <Hunt
            words={item.words ?? []}
            level={level}
            onDone={(ok) => (ok ? setStep('race') : onDone(false))}
          />
        </>
      )}
      {step === 'race' && (
        <Row row={item.row ?? []} level={level} lang={item.language} onDone={onDone} />
      )}
    </>
  );
}

function Chunk({ item, level, onDone }: GameProps) {
  const t = useT();
  const say = useSay(item);
  const parts = item.row ?? [];
  const [read, setRead] = useState(0);
  const whole = read >= parts.length;
  return (
    <>
      {whole ? (
        <div className="flex min-h-32 flex-wrap items-center justify-center gap-2 rounded-card bg-surface p-6">
          {item.ttsText.split(' ').map((w, i) => (
            <span
              key={i}
              className="rise text-center"
              style={{
                ...getActivityFont(level),
                animationDelay: `${i * 0.25}s`,
                animationFillMode: 'backwards',
              }}
            >
              {w}
            </span>
          ))}
        </div>
      ) : (
        <ActivityText text={parts[read].text} level={level} />
      )}
      <MicButton
        text={item.ttsText}
        lang={item.language}
        accepted={item.acceptedAlternates}
        withBuddy
      />
      <Button
        onClick={() => {
          if (whole) return onDone(true);
          say(read + 1 === parts.length ? item.ttsText : parts[read].text);
          setRead(read + 1);
        }}
      >
        {whole ? t('Done', 'Tapos na') : t('I read it', 'Nabasa ko')}
      </Button>
    </>
  );
}

export const GAME_SCREENS: Record<SkillItem['kind'], (props: GameProps) => React.JSX.Element> = {
  rhyme: Rhyme,
  blend: Blend,
  chop: Chop,
  flash: Flash,
  looks: Looks,
  pattern: Pattern,
  namerow: Naming,
  switchrow: Naming,
  trail: Trail,
  blendrace: BlendRace,
  chunk: Chunk,
};
