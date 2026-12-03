/**
 * Everything the app says goes through here:
 * 1. a bundled recording, 2. a voice on the device, 3. nothing (the caller shows syllables).
 */
import { AUDIO_FILES } from '../mock/audioManifest';
import { announce, simulateSpeech, speak, stopSpeaking, type Lang } from './tts';

export interface PlayOptions {
  /** The item id, to find its recording. */
  id?: string;
  slow?: boolean;
  /** Called if a later layer also fails. */
  onFail?: () => void;
}

export type Played = 'audio' | 'voice' | 'none';

let audio: HTMLAudioElement | undefined;
const VOICE_WAIT_MS = 1000;

export function stop() {
  audio?.pause();
  audio = undefined;
  stopSpeaking();
}

function browserVoice(text: string, lang: Lang, onFail?: () => void): Played {
  const synth = typeof window === 'undefined' ? undefined : window.speechSynthesis;
  // Some browsers load voices late: wait for them once, then give up politely.
  if (synth && !synth.getVoices().length && 'addEventListener' in synth) {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      synth.removeEventListener('voiceschanged', go);
      if (!speak(text, lang, onFail)) onFail?.();
    };
    synth.addEventListener('voiceschanged', go);
    setTimeout(go, VOICE_WAIT_MS);
    return 'voice';
  }
  return speak(text, lang, onFail) ? 'voice' : 'none';
}

export function play(text: string, lang: Lang, { id, slow, onFail }: PlayOptions = {}): Played {
  stop();
  const key = id && `${lang}/${id}${slow ? '.slow' : ''}`;
  if (!key || !AUDIO_FILES.includes(key)) return browserVoice(text, lang, onFail);
  const clip = new Audio(`${import.meta.env.BASE_URL}audio/${key}.mp3`);
  audio = clip;
  clip.onended = () => audio === clip && announce(false);
  const fallBack = () => {
    if (audio !== clip) return;
    announce(false);
    if (browserVoice(text, lang, onFail) === 'none') onFail?.();
  };
  clip.onerror = fallBack;
  announce(true);
  void clip.play()?.catch(fallBack);
  return 'audio';
}

/**
 * For lines nobody asked to hear (hints, suggestions). Browsers only allow speech after a tap,
 * and with sound off the buddy just mouths the words.
 */
export function sayUnprompted(text: string, lang: Lang, soundOn: boolean) {
  if (soundOn && navigator.userActivation?.hasBeenActive !== false) play(text, lang);
  else simulateSpeech(text);
}
