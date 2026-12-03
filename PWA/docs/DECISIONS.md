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
