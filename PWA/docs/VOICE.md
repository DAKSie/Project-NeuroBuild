# Voice

All speech goes through `src/lib/voice.ts`, in this order:

1. **Human recording:** `public/audio/override/{lang}/{id}.mp3` (or `.wav`) always wins.
2. **Generated clip:** `public/audio/{lang}/{id}.mp3` (or `.wav`). See `AUDIO.md`.
3. **Device voice** (`speechSynthesis`): a voice whose language starts with `fil` or `tl`.
4. **No voice:** a message, syllables with a moving highlight, and the buddy mouthing along.

"Hear it" reads only the sentence on screen. "Slowly" is the whole word at a slower rate.

Clips are matched to what is spoken through `src/mock/spoken.ts`. The list of files is read when
the app is built or the dev server starts.

## Generate clips

Use the free MMS route in `AUDIO.md` (non-commercial license). A second route, for a commercially
usable voice, is `pnpm audio:generate` with Azure Speech: set `AZURE_TTS_KEY` and
`AZURE_TTS_REGION` in your shell (never commit them), check the provider's current `fil-PH` voice
list, optionally set `TTS_VOICE_FIL` and `TTS_VOICE_EN`, then run it and `pnpm build`.

## "Say it"

The model voice plays, then the child gets a mic button. Recognition (`fil-PH` then `tl-PH`,
`en-PH` then `en-US`) is compared leniently by `src/lib/speechMatch.ts`. If it is missing, blocked
or failing, the child is told so and gets **record and compare**: hear yourself, hear the model,
tap "I said it" for effort XP. Nothing pretends to have heard anything outside Demo mode.

**Privacy:** some browsers send microphone audio to the browser vendor's speech service for
recognition. GabAi does not record to storage or upload audio itself. A record-and-compare take
lives in memory only and is discarded. A grown-up can switch the microphone off.

Test on real devices with `MIC_TEST.md`; diagnostics are at `#/dev/mic`.
