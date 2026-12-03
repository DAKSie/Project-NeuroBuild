import { useEffect, useRef, useState } from 'react';
import { useBuddyMood } from '../hooks/useBuddyMood';
import { simulateSpeech, speak } from '../lib/tts';
import { buddy, type Suggestion } from '../mock/buddy';
import { useStore } from '../store/useStore';

/** `null` while the buddy is thinking. Asks again whenever `key` changes. */
function useThought<T>(key: string, ask: () => Promise<T>): T | null {
  const [thought, setThought] = useState<{ key: string; value: T } | null>(null);
  const latest = useRef(ask);
  latest.current = ask;
  useEffect(() => {
    let live = true;
    // shortcut: the mock never rejects; a real client needs a fallback line here.
    void latest.current().then((value) => live && setThought({ key, value }));
    return () => {
      live = false;
    };
  }, [key]);
  return thought?.key === key ? thought.value : null;
}

export function useSuggestion(skip = 0): Suggestion | null {
  const language = useStore((s) => s.language);
  return useThought(`${language}:${skip}`, () => buddy.suggestNext(useStore.getState(), skip));
}

/** Says a buddy line aloud, or mouths it silently when sound is off. */
export function say(text: string) {
  const { language, comfortSettings } = useStore.getState();
  if (comfortSettings.soundOn) speak(text, language);
  else simulateSpeech(text);
}

/** Thinking while the line is on its way, then talking. `after` delays the thinking face. */
export function useBuddyLine(line: string | null, after = 0) {
  useEffect(() => {
    if (line === '') return;
    const timer = setTimeout(
      () => (line === null ? useBuddyMood.getState().setMood('thinking') : say(line)),
      after,
    );
    return () => clearTimeout(timer);
  }, [line, after]);
}

export function useHint(activityId: string, attemptCount: number, after = 0): string | null {
  const language = useStore((s) => s.language);
  const hint = useThought(`${language}:${activityId}:${attemptCount}`, () =>
    buddy.getHint(activityId, attemptCount, language),
  );
  useBuddyLine(activityId ? hint : '', after);
  return hint;
}
