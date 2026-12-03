# Decisions

- **Separate project.** GabAi lives in `PWA/` with its own `pnpm-workspace.yaml`. The Kiddo Quest
  scaffold in the parent repo is untouched. This is a front-end only prototype outside the build
  order in the root `CLAUDE.md`, as requested.
- **Logo.** The only supplied art was `public/hand-of-gabay-inverted.svg` (cream shapes made for a
  dark background). It was copied byte for byte to `public/logo.svg` and is always shown on a dark
  tile, so it is never redrawn or recolored.
- **Icons.** `public/icon-source.svg` was not supplied, so `scripts/icons.mjs` creates a placeholder
  (the logo on a dark square). Replace it and run `pnpm build`; PNG icons regenerate.
- **Tooling versions.** React 18 as requested. Vite 8, Tailwind 4, TypeScript 5.9 (newest that the
  lint tooling supports).
- **Consent is pre-ticked** because the brief asks for pre-filled consent defaults. Real consent
  must start unticked: set `DEMO_PREFILL_CONSENT` to `false` in `src/screens/GrownUp.tsx`.
- **What is stored.** The brief lists XP, streak and progress as persisted state and also says to
  store nothing about a child beyond nickname and avatar. We read this as: no personal data. Only the
  generated nickname, avatar and anonymous game progress are kept, in `localStorage` on the device.
- **Interface language** follows the chosen language too, using inline `t(en, fil)` pairs.
- **Seed data.** The demo starts with a 3 day streak (one frozen day), 40 XP and quest 6/10.
- **Number line** is a styled native range input: pointer drag, whole-number snapping and keyboard
  support come from the browser. Only 0, 5 and 10 are labelled so finding a spot is real practice.
- **Trace pad** is SVG rather than `<canvas>`: crisp at any size, uses the color tokens and is
  testable. Keyboard tracing: select the pad and press Space (or arrow right or down); each press
  inks the next quarter of a guide stroke.
- **Trace score** (mock, generous): 70% of the guide has ink within 10 grid units, and no more than
  three times the needed ink (scribble guard).
- **Hint bubble** on try-again sits inline instead of over a backdrop: it is the screen's content,
  so there is nothing to dismiss.
- **Buddy ranking:** share of correct answers per skill over the last 10 tries; an untried skill
  counts as 50%. Ties keep reading, number sense, handwriting.
- **Motion** between screens is plain CSS keyed on the route; Framer Motion is used for the XP count.
- **Star map** shows one star per finished activity of a skill, with no numbers.
- **Co-play, friend approval, block and report** are mocked on the device. A friend added by code
  stays "waiting for a grown-up". Team quest is reached from Home and Friends (not the bottom bar).
- **Icons come from the Iconify API** (per the icons patch), the one exception to "no network
  calls". Requests carry only icon names, but the host sees the device's IP address on first load.
- **Icon offline cache:** the first visit fetches icons before the service worker is in control, so
  the app also writes those replies into the same cache. Only the main API host is used.
- **Levels:** a correct answer, or coming back to a missed activity, counts toward moving up (3 in a
  row). A first-try miss breaks the run; two in a row move down one level. "Make it easier" lasts
  until that activity is answered correctly, and eased answers neither raise nor lower the level.
- **+3 XP** is paid when an answer is first given at a level harder than any tried in that skill.
- **Letter spacing** per level is shifted by the comfort slider (its default gives the level's own
  value). The comfort preview uses the reading level.
- **Traced letter:** the level font applies to the letter in the handwriting prompt. The guide path
  on the pad is fixed strokes, so it looks the same at every level.
- **Level names** are the only thing shown to the child; font names appear only in code and credits.
- **No UI credits line:** both icon sets are MIT licensed, which needs no on-screen attribution.
- **Practice tracks** reach the child from Home ("Practice tracks") and from the buddy, whose first
  idea now comes from `skillRouter`; "Pick something else" walks reading, number sense and
  handwriting. They count as reading for XP, level, streak and quest.
- **"At most 3 buttons"** is read as at most three answer choices; "Hear it", the level button and
  back stay available.
- **Sliding sounds together** uses a native range input (drag or arrow keys). Naming is self-paced
  taps with a scripted mic. The pace bar counts items done; the comparison with the child's own
  best is given in words at the end.
- **Weekly grown-up view** is not built; the attempts it needs are logged on the device.
- **One lively buddy per screen:** the small one beside a hint bubble is still.
- **Try-again** shows the encouraging face for about 1.6 s, then thinks and speaks the hint.
- **Buddy lines are read aloud** automatically (hints and suggestions) unless sound is off.
- **Confetti** now comes from the cheering mood instead of the success screen.
- **Rive and Lottie runtimes are precached** even while off, as the patch asks. That adds several
  megabytes to the offline download.
- **The buddy's button** on Home reads the suggestion aloud; on activity screens it opens a hint.

## Reading and spelling only (supersedes earlier entries about other skills and old colors)

- **Scope:** only reading and spelling activities remain. Co-play builds a word, taking turns.
- **Copy layer:** the inline `t(english, filipino)` pairs are the small typed dictionary; no i18n
  library was added. "Both" switches language after each completed activity.
- **Persisted data** moved to version 2. Progress is kept; removed settings are dropped.
- **Underline Detective XP:** effort XP on the first unsuccessful try; a solve after peeking or
  after the sentence returned earns effort XP instead of the full amount.
- **Today's path** shows the router's track, Underline Detective and one more, which keeps to two
  track colors. The game hub necessarily shows all four.
- **Say it** takes two taps: the model voice, then the child's turn.
- **Grown-up check** is one multiplication question. It is not real verification.
- **Warm-up** adjusts only sound and word tracks.
- **Weekly view** is a list of tracks practiced, inside Grown-up settings.

## Audio and microphone

- **Recordings are found by their text** (`src/mock/spoken.ts`), so every spoken line can use one.
  Slow variants end in `-slow` rather than `.slow`.
- **No fake listening.** Pretend success exists only in Demo mode, labelled, off by default.
- **Android:** the level meter is off while recognition runs, because both cannot use the mic.
- **Consent wording** says GabAi does not store or upload audio. It does not say "never records",
  since record-and-compare holds a recording in memory until it is thrown away.
- **Self-reported practice** ("I said it") earns effort XP each time and claims no accuracy.
- **The Azure script** (`pnpm audio:generate`) stays as a later route to licensed voices.

## Browser results (fill in after testing with MIC_TEST.md)

| Device and browser | Level meter | fil-PH | tl-PH | en-PH | en-US | Record and compare |
| ------------------ | ----------- | ------ | ----- | ----- | ----- | ------------------ |
| Android, Chrome    |             |        |       |       |       |                    |
| iPhone, Safari     |             |        |       |       |       |                    |
| Windows, Chrome    |             |        |       |       |       |                    |
