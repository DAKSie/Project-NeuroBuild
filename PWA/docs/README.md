# GabAi

Learn, play, grow. A calm, mobile-first reading and spelling game for children. This is a hackathon prototype: front-end only, with no backend,
database or real AI calls.

## Run

Needs Node 22.18 or newer and pnpm. Run everything from the `PWA/` folder.

```
pnpm install
pnpm dev        # development server (component gallery at /#/dev/components)
pnpm test       # unit and flow tests
pnpm lint       # ESLint and Prettier check
```

## Build and preview

```
pnpm build      # regenerates icons, typechecks, builds into dist/
pnpm preview    # serves dist/ so the service worker and install can be tried
```

Offline use and installing only work on the built app (`pnpm preview` or a deployed copy), over
`localhost` or HTTPS.

## Deploy to static hosting

Upload the contents of `dist/` to any HTTPS static host (GitHub Pages, Netlify, Cloudflare Pages,
a plain web server). Paths are relative and routing uses the URL hash, so no rewrite rules or base
path setting are needed, and a subfolder works.

## Replace the mock buddy with a real API

1. Write a class or object that implements `BuddyClient` in `src/mock/buddy.ts`
   (`suggestNext` and `getHint`).
2. Point the exported `buddy` constant at it.
3. Call your own server, never a model provider from the browser: keys must not ship to the client.
4. The model only proposes. Verify in code before showing anything: validate the response shape,
   accept only known activity ids, and reject any hint that contains the answer. On failure or
   when offline, fall back to `mockBuddy`.
5. Add that fallback in `src/app/useBuddy.ts`; the mock never rejects, so none exists yet.
6. Send no names or free text. Answers stay checked by `src/lib/check.ts`.

## Icons and fonts

- Icons are listed by meaning in `src/lib/icons.ts` and drawn only through `AppIcon`. They come
  from the Iconify API on the first visit and are then cached for offline use.
- `pnpm icons:check` verifies every name. It runs before each build; if Iconify cannot be reached
  it warns and lets the build continue.
- Fonts are bundled and precached. Activity text changes font by level (`src/lib/activityFont.ts`);
  the level rules are in `src/lib/level.ts`. Licenses are in `CREDITS.md`.

## Voice

`pnpm audio:generate` records the items when Azure keys are set. See `VOICE.md`.

## What is mocked

- Buddy ideas and hints (fixed text, 600 to 900 ms pause).
- "Say it" (scripted unless the experimental real mic is switched on).
- The grown-up check in Grown-up settings (a single question).
- Friends, friend codes (only `STAR-42`), grown-up approval, co-play partner, block and report.
- Team quest progress made by others.

## Before real use

- Consent is pre-ticked for the demo: set `DEMO_PREFILL_CONSENT` to `false` in
  `src/screens/GrownUp.tsx`.
- Replace the placeholder `public/icon-source.svg`.
- Have a fluent Filipino speaker review `FILIPINO_REVIEW.md`.
- Replace the one-question grown-up check with real parental verification.

See `DEMO.md` for the tap path and `DECISIONS.md` for assumptions.
