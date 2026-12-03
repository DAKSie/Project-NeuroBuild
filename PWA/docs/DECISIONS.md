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
