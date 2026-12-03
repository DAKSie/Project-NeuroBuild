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
