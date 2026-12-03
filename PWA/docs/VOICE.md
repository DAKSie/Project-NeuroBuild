# Voice

All speech goes through `src/lib/voice.ts`, in this order:

1. **Recording:** `public/audio/{lang}/{itemId}.mp3` (and `.slow.mp3`), precached for offline use.
   Only files listed in `src/mock/audioManifest.ts` are tried.
2. **Device voice** (`speechSynthesis`): a voice whose language starts with `fil` or `tl` (any case,
   `-` or `_`), on-device ones first. Unprompted lines wait until the child has tapped something.
3. **No voice:** a friendly message, the words split into syllables with a moving highlight, and the
   buddy still mouths along.

**No recordings are included yet.** Until you generate them, Filipino playback depends on the
device having a Filipino voice, and many do not.

## Generate recordings

The script uses Azure Speech at build time only. No key is stored in the repo or the app.

1. Create a Speech resource, then set `AZURE_TTS_KEY` and `AZURE_TTS_REGION` in your shell.
2. Check the provider's current voice list for a `fil-PH` voice:
   `https://learn.microsoft.com/azure/ai-services/speech-service/language-support?tabs=tts`.
   Defaults are `fil-PH-BlessicaNeural` and `en-PH-RosaNeural`; override with `TTS_VOICE_FIL` and
   `TTS_VOICE_EN`.
3. Run `pnpm audio:generate`, then `pnpm format` and `pnpm build`.

Without keys the script prints these steps and exits. Existing files are not recorded again: delete
a file to remake it. To use another provider, change the request in
`scripts/audio-generate.mjs`; the file names are the only contract.

Recorded: stories, practice items, Underline Detective sentences and each target word slowly by
syllable. Hints, buddy lines and single sounds use the device voice. Listen to every recording
before a demo, since syllables are split by rule.

## "Say it"

The model voice plays, the child taps again and repeats. Listening is **scripted** by default.
A grown-up can turn on **Real mic (experimental)** in Grown-up settings. It uses the browser's
speech recognition (`fil-PH` or `en-PH`), compares leniently and always answers kindly. If it is
missing, denied or fails, the scripted success runs.

We never record, store or upload audio. **The browser's speech recognition may send audio to the
browser vendor**, which is why it is off by default.
