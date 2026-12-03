import { useCallback, useEffect, useRef, useState } from 'react';
import { afterQuiet, listen, NOTHING, recognizerClass, type Heard } from '../lib/listen';
import { canMeterWhileRecognizing, openMic, type Mic } from '../lib/mic';
import { stop as stopAudio } from '../lib/voice';

export function useSpeechRecognition() {
  const [heard, setHeard] = useState<Heard>(NOTHING);
  const [level, setLevel] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const isSupported = Boolean(recognizerClass());
  // Everything belonging to the current attempt, so it can be dropped in one go.
  const attempt = useRef<{ drop: () => void; stop: () => void } | undefined>(undefined);

  const drop = useCallback(() => {
    attempt.current?.drop();
    attempt.current = undefined;
  }, []);
  useEffect(() => drop, [drop]);

  const start = useCallback(
    (lang: string) => {
      drop();
      const Recognition = recognizerClass();
      if (!Recognition) {
        setHeard({ ...NOTHING, lang, state: 'error', errorCode: 'unsupported' });
        return;
      }
      let session: ReturnType<typeof listen> | undefined;
      let mic: Mic | undefined;
      let finished = false;
      const closeMic = () => {
        finished = true;
        mic?.close();
        mic = undefined;
      };
      setHeard({ ...NOTHING, lang, state: 'starting' });
      setLog([]);
      // Wait for the model voice to finish before opening the mic.
      const cancel = afterQuiet(() => {
        session = listen(Recognition, lang, {
          silence: stopAudio,
          onChange: (next) => {
            setHeard(next);
            if (['done', 'error', 'idle'].includes(next.state)) closeMic();
          },
          onLog: (event) =>
            setLog((l) => [...l, `${new Date().toISOString().slice(11, 23)} ${event}`].slice(-60)),
        });
        if (canMeterWhileRecognizing() && navigator.mediaDevices) {
          openMic(setLevel).then(
            (opened) => (finished ? opened.close() : (mic = opened)),
            () => undefined, // the recognizer reports its own permission errors
          );
        }
      });
      attempt.current = {
        stop: () => session?.stop(),
        drop: () => {
          cancel();
          session?.abort();
          closeMic();
        },
      };
    },
    [drop],
  );

  const stop = useCallback(() => attempt.current?.stop(), []);

  return {
    state: heard.state,
    interimTranscript: heard.interim,
    finalTranscript: heard.final,
    alternatives: heard.alternatives,
    errorCode: heard.errorCode,
    errorMessage: heard.errorMessage,
    language: heard.lang,
    level,
    log,
    isSupported,
    start,
    stop,
  };
}
