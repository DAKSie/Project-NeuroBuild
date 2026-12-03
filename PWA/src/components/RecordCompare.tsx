import { useEffect, useRef, useState } from 'react';
import { useT } from '../app/useT';
import { openMic, type Mic } from '../lib/mic';
import type { Lang } from '../lib/tts';
import { play, stop } from '../lib/voice';
import { XP } from '../lib/xp';
import { useStore } from '../store/useStore';
import { AppIcon } from './AppIcon';
import { Button } from './Button';
import { LevelMeter } from './LevelMeter';

const MAX_MS = 10000;

/**
 * The honest way without speech recognition: record, listen to both, decide for yourself.
 * The recording lives in memory only and is thrown away. No accuracy is claimed.
 */
export function RecordCompare({ text, lang }: { text: string; lang: Lang }) {
  const t = useT();
  const [state, setState] = useState<'idle' | 'recording' | 'recorded' | 'blocked' | 'said'>(
    'idle',
  );
  const [level, setLevel] = useState(0);
  const mic = useRef<Mic>(undefined);
  const recorder = useRef<MediaRecorder>(undefined);
  const url = useRef('');
  const gone = useRef(false);

  const release = () => {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = '';
  };
  const finishRecording = () => {
    if (recorder.current?.state === 'recording') recorder.current.stop();
  };

  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      finishRecording();
      mic.current?.close();
      release();
    };
  }, []);

  useEffect(() => {
    if (state !== 'recording') return;
    const limit = setTimeout(finishRecording, MAX_MS);
    return () => clearTimeout(limit);
  }, [state]);

  const record = async () => {
    stop();
    release();
    try {
      const opened = await openMic(setLevel);
      if (gone.current) return opened.close();
      mic.current = opened;
      const chunks: Blob[] = [];
      const r = new MediaRecorder(opened.stream);
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        opened.close();
        if (gone.current) return;
        url.current = URL.createObjectURL(new Blob(chunks, { type: r.mimeType }));
        setState('recorded');
      };
      r.start();
      recorder.current = r;
      setState('recording');
    } catch {
      mic.current?.close();
      setState('blocked');
    }
  };

  const said = () => {
    release();
    useStore.getState().addEffort();
    setState('said');
  };

  if (state === 'said') {
    return (
      <p role="status" className="m-0 text-center font-bold">
        {t(`Thanks for practicing! +${XP.effort} XP`, `Salamat sa pag-ensayo! +${XP.effort} XP`)}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2 rounded-card border-[1.5px] border-line p-3">
      <p className="m-0 text-center font-bold">{t('Record and compare', 'I-record at ihambing')}</p>
      {state === 'blocked' && (
        <p role="status" className="m-0 text-center">
          {t(
            'I could not use the microphone. Say it out loud, then tap "I said it".',
            'Hindi ko magamit ang mikropono. Sabihin nang malakas, tapos pindutin ang "Nasabi ko".',
          )}
        </p>
      )}
      {state === 'recording' ? (
        <>
          <LevelMeter level={level} label={t('Your voice', 'Boses mo')} />
          <Button variant="secondary" onClick={finishRecording}>
            {t('Stop', 'Itigil')}
          </Button>
        </>
      ) : (
        state !== 'blocked' && (
          <Button variant="secondary" onClick={() => void record()}>
            <AppIcon name="microphone" decorative />
            {state === 'recorded'
              ? t('Record again', 'Mag-record ulit')
              : t('Record me', 'I-record ako')}
          </Button>
        )
      )}
      {state === 'recorded' && (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => void new Audio(url.current).play()}>
            {t('Hear yourself', 'Pakinggan ang sarili')}
          </Button>
          <Button variant="secondary" onClick={() => play(text, lang)}>
            {t('Hear the model', 'Pakinggan ang halimbawa')}
          </Button>
        </div>
      )}
      {(state === 'recorded' || state === 'blocked') && (
        <Button onClick={said}>{t('I said it', 'Nasabi ko')}</Button>
      )}
    </div>
  );
}
