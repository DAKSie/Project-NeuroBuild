/**
 * Everything the app says goes through here:
 * 1. a human recording (audio/override), 2. a generated clip, 3. a voice on the device,
 * 4. nothing (the caller shows syllables).
 */
import { CLIPS, clipKey } from '../mock/spoken';
import { announce, simulateSpeech, speak, stopSpeaking, type Lang } from './tts';

export interface PlayOptions {
  slow?: boolean;
  /** Called if a later layer also fails. */
  onFail?: () => void;
}

export type Played = 'audio' | 'voice' | 'none';

const ids = new Map(CLIPS.map((c) => [clipKey(c.text, c.lang, c.slow), c.id]));

/** Recordings for a line, best first. `files` are the paths found under public/audio. */
export function recordingsFor(
  text: string,
  lang: Lang,
  slow?: boolean,
  files: string[] = __AUDIO_FILES__,
) {
  const id = ids.get(clipKey(text, lang, slow));
  if (!id) return [];
  return [`override/${lang}/${id}`, `${lang}/${id}`].flatMap((stem) =>
    files.filter((f) => f === `${stem}.mp3` || f === `${stem}.wav`),
  );
}

let audio: HTMLAudioElement | undefined;
const VOICE_WAIT_MS = 1000;

export function stop() {
  audio?.pause();
  audio = undefined;
  stopSpeaking();
}

function browserVoice(text: string, lang: Lang, { slow, onFail }: PlayOptions): Played {
  const synth = typeof window === 'undefined' ? undefined : window.speechSynthesis;
  // Some browsers load voices late: wait for them once, then give up politely.
  if (synth && !synth.getVoices().length && 'addEventListener' in synth) {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      synth.removeEventListener('voiceschanged', go);
      if (!speak(text, lang, onFail, slow)) onFail?.();
    };
    synth.addEventListener('voiceschanged', go);
    setTimeout(go, VOICE_WAIT_MS);
    return 'voice';
  }
  return speak(text, lang, onFail, slow) ? 'voice' : 'none';
}

export function play(text: string, lang: Lang, { slow, onFail }: PlayOptions = {}): Played {
  stop();
  const files = recordingsFor(text, lang, slow);
  if (!files.length) return browserVoice(text, lang, { slow, onFail });

  const attempt = (index: number) => {
    const clip = new Audio(`${import.meta.env.BASE_URL}audio/${files[index]}`);
    audio = clip;
    let failed = false;
    const next = () => {
      if (failed || audio !== clip) return;
      failed = true;
      if (index + 1 < files.length) return attempt(index + 1);
      announce(false);
      if (browserVoice(text, lang, { slow, onFail }) === 'none') onFail?.();
    };
    clip.onended = () => audio === clip && announce(false);
    clip.onerror = next;
    announce(true);
    void clip.play()?.catch(next);
  };
  attempt(0);
  return 'audio';
}

/**
 * For lines nobody asked to hear (hints, suggestions). Browsers only allow speech after a tap,
 * and with sound off the buddy just mouths the words.
 */
export function sayUnprompted(text: string, lang: Lang, soundOn: boolean, slow?: boolean) {
  if (soundOn && navigator.userActivation?.hasBeenActive !== false) play(text, lang, { slow });
  else simulateSpeech(text);
}
