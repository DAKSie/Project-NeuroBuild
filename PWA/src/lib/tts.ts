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

/** Returns false when there is no suitable voice, so the caller can show a visual fallback. */
export function speak(text: string, lang: Lang, onError?: () => void): boolean {
  const s = synth();
  const voice = s && findVoice(s.getVoices(), lang);
  if (!s || !voice) return false;
  s.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.85;
  utterance.onerror = (e) => {
    if (e.error !== 'canceled' && e.error !== 'interrupted') onError?.();
  };
  s.speak(utterance);
  return true;
}

export const stopSpeaking = () => synth()?.cancel();
