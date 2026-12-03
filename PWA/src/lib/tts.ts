export type Lang = 'en' | 'fil';

const PREFIXES: Record<Lang, string[]> = { en: ['en'], fil: ['fil', 'tl'] };

const synth = () => (typeof window !== 'undefined' ? window.speechSynthesis : undefined);

// Voices load lazily in some browsers: asking early warms the list.
synth()?.getVoices();

/** Prefers an on-device voice so speech keeps working offline. */
export function findVoice(voices: SpeechSynthesisVoice[], lang: Lang) {
  const matches = voices.filter((v) =>
    PREFIXES[lang].some((p) => v.lang.toLowerCase().split(/[-_]/)[0] === p),
  );
  return matches.find((v) => v.localService) ?? matches[0];
}

type Listener = (speaking: boolean) => void;
const listeners = new Set<Listener>();
let speaking = false;
let pretend: ReturnType<typeof setTimeout> | undefined;
/** Chrome drops events of utterances that are no longer referenced. */
let current: SpeechSynthesisUtterance | undefined;

export const isSpeaking = () => speaking;

/** Hear about speech starting (true) and ending (false). */
export function onSpeaking(listener: Listener) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function announce(next: boolean) {
  clearTimeout(pretend);
  if (speaking === next) return;
  speaking = next;
  listeners.forEach((l) => l(next));
}

/** No sound: "talk" for about as long as the line would take. */
export function simulateSpeech(text: string) {
  announce(true);
  clearTimeout(pretend);
  pretend = setTimeout(() => announce(false), Math.min(8000, Math.max(1000, text.length * 60)));
}

/** Returns false when there is no suitable voice, so the caller can show a visual fallback. */
export function speak(text: string, lang: Lang, onError?: () => void, slow?: boolean): boolean {
  const s = synth();
  const voice = s && findVoice(s.getVoices(), lang);
  if (!s || !voice) {
    simulateSpeech(text);
    return false;
  }
  s.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = slow ? 0.55 : 0.85;
  // A newer line replaces this one, so only the latest may end the talking.
  const finish = () => current === utterance && announce(false);
  utterance.onend = finish;
  utterance.onerror = (e) => {
    finish();
    if (e.error !== 'canceled' && e.error !== 'interrupted') onError?.();
  };
  current = utterance;
  announce(true);
  s.speak(utterance);
  return true;
}

export function stopSpeaking() {
  current = undefined;
  synth()?.cancel();
  announce(false);
}
