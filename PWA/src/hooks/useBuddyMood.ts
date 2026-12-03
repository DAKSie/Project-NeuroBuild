import { useEffect } from 'react';
import { create } from 'zustand';
import type { Mood } from '../components/buddy/renderers/types';
import { onSpeaking } from '../lib/tts';

interface MoodState {
  mood: Mood;
  /** With `holdMs`, the buddy goes back to idle afterwards. */
  setMood: (mood: Mood, options?: { holdMs?: number }) => void;
}

let timer: ReturnType<typeof setTimeout> | undefined;

export const useBuddyMood = create<MoodState>()((set) => ({
  mood: 'waving',
  setMood: (mood, { holdMs } = {}) => {
    clearTimeout(timer);
    set({ mood });
    if (holdMs) timer = setTimeout(() => set({ mood: 'idle' }), holdMs);
  },
}));

// Whatever the app speaks, the buddy mouths it.
onSpeaking((speaking) => {
  const { mood, setMood } = useBuddyMood.getState();
  if (speaking) setMood('talking');
  else if (mood === 'talking') setMood('idle');
});

/** Sets the mood when a screen opens. */
export function useMoodOnOpen(mood: Mood, holdMs?: number) {
  useEffect(() => useBuddyMood.getState().setMood(mood, { holdMs }), [mood, holdMs]);
}
