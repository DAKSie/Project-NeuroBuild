import { useEffect, useRef, useState } from 'react';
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

export function useHint(activityId: string, attemptCount: number): string | null {
  const language = useStore((s) => s.language);
  return useThought(`${language}:${activityId}:${attemptCount}`, () =>
    buddy.getHint(activityId, attemptCount, language),
  );
}
