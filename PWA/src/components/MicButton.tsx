/** "Say it": the model voice, then the child's turn. It only claims what it really heard. */
import { useEffect, useRef, useState } from 'react';
import { useT } from '../app/useT';
import { useBuddyMood } from '../hooks/useBuddyMood';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { afterQuiet, cannotListen, explain } from '../lib/listen';
import { matchSpeech, NEAR } from '../lib/speechMatch';
import { syllables } from '../lib/syllables';
import type { Lang } from '../lib/tts';
import { play } from '../lib/voice';
import { XP } from '../lib/xp';
import { useStore } from '../store/useStore';
import { AppIcon } from './AppIcon';
import { Button } from './Button';
import { LiveBuddy } from './buddy/LiveBuddy';
import { DemoListen } from './DemoListen';
import { RecordCompare } from './RecordCompare';

interface Props {
  text: string;
  lang: Lang;
  /** Other spellings of the answer a recognizer may return. */
  accepted?: string[];
  /** Show a buddy here, on screens that have none. */
  withBuddy?: boolean;
}

export function MicButton(props: Props) {
  // A new line to say starts the whole turn over.
  return <SayIt key={props.text} {...props} />;
}

function SayIt({ text, lang, accepted, withBuddy }: Props) {
  const t = useT();
  const micOn = useStore((s) => s.comfortSettings.micOn);
  const demo = useStore((s) => s.comfortSettings.demoMode);
  const [turn, setTurn] = useState<'idle' | 'model' | 'mine'>('idle');
  const cancel = useRef<() => void>(undefined);
  useEffect(() => () => cancel.current?.(), []);

  const begin = () => {
    setTurn('model');
    play(text, lang);
    cancel.current = afterQuiet(() => setTurn('mine'));
  };

  return (
    <div className="flex flex-col gap-2">
      {turn !== 'mine' ? (
        <Button variant="secondary" disabled={turn === 'model'} onClick={begin}>
          <AppIcon name="microphone" decorative />
          {turn === 'model' ? t('Listen first…', 'Makinig muna…') : t('Say it', 'Sabihin')}
        </Button>
      ) : (
        <>
          {withBuddy && (
            <div className="flex justify-center">
              <LiveBuddy size="md" />
            </div>
          )}
          {demo ? (
            <DemoListen />
          ) : micOn ? (
            <Listening text={text} lang={lang} accepted={accepted} />
          ) : (
            <>
              <p className="m-0 text-center">
                {t('The microphone is switched off.', 'Nakapatay ang mikropono.')}
              </p>
              <SaidItOnly />
            </>
          )}
        </>
      )}
    </div>
  );
}

/** No mic at all: the child says it and tells us. Effort XP, no accuracy claim. */
function SaidItOnly() {
  const t = useT();
  const [said, setSaid] = useState(false);
  if (said) {
    return (
      <p role="status" className="m-0 text-center font-bold">
        {t(`Thanks for practicing! +${XP.effort} XP`, `Salamat sa pag-ensayo! +${XP.effort} XP`)}
      </p>
    );
  }
  return (
    <Button
      variant="secondary"
      onClick={() => {
        useStore.getState().addEffort();
        setSaid(true);
      }}
    >
      {t('I said it', 'Nasabi ko')}
    </Button>
  );
}

function Listening({ text, lang, accepted }: Omit<Props, 'withBuddy'>) {
  const t = useT();
  const mic = useSpeechRecognition();
  const [recordInstead, setRecordInstead] = useState(false);
  const busy = ['starting', 'listening', 'hearing', 'processing'].includes(mic.state);
  const result =
    mic.state === 'done'
      ? matchSpeech(
          mic.alternatives.map((a) => a.transcript),
          text,
          { lang, accepted },
        )
      : null;
  const outcome = !result ? null : result.matched ? 'match' : result.score >= NEAR ? 'near' : 'no';

  useEffect(() => {
    const { setMood } = useBuddyMood.getState();
    if (mic.state === 'listening' || mic.state === 'hearing') setMood('listening');
    else if (outcome) setMood(outcome === 'match' ? 'cheering' : 'encouraging', { holdMs: 2500 });
    else if (mic.state === 'error') setMood('idle');
  }, [mic.state, outcome]);

  if (!mic.isSupported || recordInstead) {
    return (
      <>
        {!mic.isSupported && <p className="m-0 text-center">{t(...explain('unsupported').kid)}</p>}
        <RecordCompare text={text} lang={lang} />
      </>
    );
  }

  const failed = mic.state === 'error' && mic.errorCode ? mic.errorCode : null;
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span className="relative grid size-28 place-items-center">
        <span
          aria-hidden="true"
          className="absolute inset-2 rounded-full border-4 border-team transition-transform duration-100"
          style={{ transform: `scale(${1 + (busy ? mic.level * 0.35 : 0)})` }}
        />
        <button
          type="button"
          aria-label={
            busy
              ? t('Stop listening', 'Itigil ang pakikinig')
              : t('Tap and talk', 'Pindutin at magsalita')
          }
          onClick={() => (busy ? mic.stop() : mic.start(lang === 'fil' ? 'fil-PH' : 'en-PH'))}
          className="grid size-20 place-items-center rounded-full border-0 bg-ink text-bg active:scale-[0.97]"
        >
          <AppIcon name="microphone" size={40} decorative />
        </button>
      </span>
      <p role="status" className="m-0">
        {mic.state === 'idle' &&
          t(
            'Tap, then talk. Your browser may ask to use the microphone.',
            'Pindutin, saka magsalita. Maaaring humingi ng pahintulot ang browser.',
          )}
        {mic.state === 'starting' && t('Getting ready…', 'Naghahanda…')}
        {mic.state === 'listening' && t('I am listening…', 'Nakikinig ako…')}
        {mic.state === 'hearing' && t('I can hear you!', 'Naririnig kita!')}
        {mic.state === 'processing' && t('Thinking about it…', 'Iniisip ko…')}
      </p>
      {(mic.interimTranscript || mic.finalTranscript) && (
        <p className="m-0 text-2xl text-ink-2">{mic.interimTranscript || mic.finalTranscript}</p>
      )}
      {result && (
        <div role="status" className="rise flex flex-col gap-1">
          <p className="m-0 font-bold">
            {outcome === 'match' && t('I heard you! Wonderful!', 'Narinig kita! Napakahusay!')}
            {outcome === 'near' &&
              t("Almost! Let's try that sound again", 'Malapit na! Ulitin natin ang tunog')}
            {outcome === 'no' &&
              t('Good try! Here is a hint.', 'Magandang subok! Heto ang pahiwatig.')}
          </p>
          <p className="m-0 text-sm">
            {t('I heard', 'Ang narinig ko')}: {result.heard}
          </p>
          {outcome !== 'match' && (
            <p className="m-0">
              {text
                .split(/\s+/)
                .map((w) => syllables(w).join('·'))
                .join(' ')}
            </p>
          )}
        </div>
      )}
      {failed && (
        <p role="status" className="m-0 flex items-center gap-2">
          <AppIcon name="retry" decorative />
          {t(...explain(failed).kid)}
        </p>
      )}
      {failed &&
        (cannotListen(failed) ? (
          <RecordCompare text={text} lang={lang} />
        ) : (
          <Button variant="secondary" onClick={() => setRecordInstead(true)}>
            {t('Record and compare instead', 'Mag-record na lang at ihambing')}
          </Button>
        ))}
    </div>
  );
}
