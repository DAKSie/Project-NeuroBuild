# GabAi handoff: continue from step 5

## Role

You are a senior front-end engineer and product designer. Finish a clickable, installable PWA
prototype for **GabAi** (exact capitalization: G, a, b, A, i). Hackathon prototype: front-end only,
no backend, no real AI calls, no database. Everything is mocked but must feel real. Work in small
steps, commit after each step, and make sure `pnpm build`, `pnpm test` and `pnpm lint` pass before
moving on.

## Where things stand

- Folder: `PWA/` (its own pnpm root). Branch: `gabai-prototype`. Leave the parent repo
  (`frontend/`, `backend/`, root `CLAUDE.md` app) untouched. Do not commit `../.claude/`.
- Done and committed: step 1 (scaffold), steps 2 and 3 (one commit: components, store, screens
  01-04), step 4 (reading 05, answer checking, feedback 08 and 09). 17 tests passed at step 4.
- Not yet checked: nothing has been opened in a real browser. No visual, offline, install or
  Lighthouse check has been run.
- Remaining: steps 5 to 10 below.

### Code notes

- `src/app/router.tsx` exports `routes` (tests use `createMemoryRouter`) and `router` (hash).
  Add new screens under `RequireProfile`. `/dev/components` exists only in dev.
- `src/app/Layout.tsx`: 480px column, `html lang`, bottom nav on `/home`, `/friends`,
  `/team-quest`, `/me`. "Play" tab points to `/buddy` (not built yet). Unknown routes go to
  `/welcome`.
- Copy is inline: `const t = useT(); t('Next', 'Susunod')`.
- `src/app/useActivity.ts`: `useActivity(skill)` (reads `?id=`, else `pickActivity`) and
  `useFinish()` (records the attempt, opens feedback with `FeedbackState`, including `misses` and
  `fromBuddy`). Reuse both for number line and handwriting.
- Feedback "Next": goes to `/buddy`, or `/home` if the activity was started with
  `state.fromBuddy`. The buddy's "Yes" must pass `{ state: { fromBuddy: true } }`.
- `FeedbackTryAgain.tsx` still needs the hint bubble (step 5).
- `Home.tsx` suggestion card is static; make it show the buddy's suggestion (step 5).
- Store (`src/store/useStore.ts`, persist key `gabai`) already has comfort settings, friends,
  `addFriend` (only `STAR-42`), `blockFriend`, `awardStyle`, `questThisWeek`, `reset`.
- Components ready: `Sheet` (native dialog bottom sheet), `HintBubble` (`text={null}` shows typing
  dots), `PhraseChip`, `AvatarTag`, `ProgressBar`, `TTSButton` (needs `soundOn`), `TextBlock`.
  Still to build: `NumberLine`, `TraceCanvas`, `ComfortSheet`. Add new ones to the gallery.
- Mock data ready: `activities.ts` (7 reading with 3 hints each, 5 number, 4 traces as polylines
  on a 100x100 grid), `friends.ts`, `achievements.ts` (unlock at 3, 7, 10), `phrases.ts`,
  `avatars.ts`. Still to write: `buddy.ts`.
- Tests that render the correct-feedback screen mock `canvas-confetti`.
- The supplied logo art is cream, so `Logo.tsx` shows it on a dark tile. Never recolor it.
- `scripts/icons.mjs` runs before build and uses `public/icon-source.svg` (currently a
  placeholder; keep the TODO).
- Keep `docs/DECISIONS.md` up to date.
- Windows: very long shell heredocs get rejected; write files with the editor tool.

## Product context

Mobile-first learning game for children aged 5 to 14 who have, or are at risk of, dyslexia,
dyscalculia or dysgraphia.

- Kids only. No teacher or admin screens. Only a guardian consent gate at sign-up.
- Skill-based and non-diagnostic: NEVER show the words dyslexia, dyscalculia, dysgraphia,
  disorder, diagnosis or any label. Group content by skills: reading, number sense, handwriting.
- AI buddy suggests the next topic and gives Socratic hints, never the direct answer. Answers are
  checked by deterministic code; the buddy only explains.
- English and Filipino. One language per activity, never mixed in one question.
- Every activity is multimodal: see it, hear it (TTS button), do it (tap, drag or trace).
- Safe social: friend codes only, avatar plus generated nickname, co-op games, NO free-text chat
  (preset phrases and stickers only), block and report on every co-play screen. Interest-based
  matching, never location. No leaderboard.
- XP rewards effort (attempts, persistence, trying a new text style), not only correct answers.
- Team quest: ONE shared progress bar, shared achievements, weekly reset. Never show who
  contributed least.
- Streak with a freeze day.
- Reading text starts in wide-spacing Lexend, can change to standard sans, italic and cursive, and
  can always switch back. Spacing, size and tint are comfort settings, not a treatment.

## Stack

Vite, React 18, TypeScript, pnpm, Tailwind with CSS variable tokens, React Router (HashRouter),
Zustand with persist, Framer Motion, vite-plugin-pwa, Web Speech API with visual fallback,
canvas-confetti, self-hosted Lexend, Inter and Playpen Sans, Vitest, React Testing Library, ESLint,
Prettier.

## Design rules

- Tokens are in `src/styles/tokens.css`. Accents are used sparingly and never as the only signal.
  Retry color is never red.
- Primary button: fill `--text`, text `--bg`. Secondary: fill `--surface`, 1.5px `--border`.
- Design at 390x844, max width 480px. Touch targets at least 56x56. Card radius 20, round
  buttons, no heavy shadows. rem and flexible layout. Spacing 8, 12, 16, 24, 32.
- Body 18px minimum, activity text 24-32px, headings 28-36px. Left-aligned, no all caps, no
  justified text. Reading letter spacing +0.05em, line height 1.6.
- WCAG AA contrast, visible focus, aria-labels on icon buttons, no flashing, no countdown timers,
  reduced motion respected, everything works by tap and keyboard.
- At most 3 primary buttons per screen. No cluttered screens.

## Screens left to build

- 06 `/play/number-line`: "Where does 7 go?" draggable marker on a 0-10 line (pointer events,
  snaps to integers, keyboard too), TTS button, "Check".
- 07 `/play/handwriting`: trace a letter on a canvas with a guide path, "Start over", "Done".
  Score by simple path coverage and smoothness (mocked, generous). Needs a keyboard way to trace.
- 09 `/feedback/try-again`: add the Socratic hint bubble. Never show the answer.
- 10 `/buddy`: bubble suggesting the next topic, "Yes, let's go" and "Pick something else".
- 11 `/friends`: avatar plus nickname tags, add by friend code (pre-filled "STAR-42", note "A
  grown-up must approve new friends"), "Play together".
- 12 `/play/together`: co-op, two avatars sharing one number-line or word-building task, preset
  phrase chips and sticker chips, block and report. NO text input.
- 13 `/team-quest`: one shared bar, 3 achievements locked and unlocked, weekly reset note, friends
  with equal visual weight.
- 14 `/me`: star map of the 3 skills (stars only, no scores or labels), streak calendar showing a
  freeze day, XP total, link to Comfort menu.
- 15 Comfort menu: bottom sheet with text size slider, letter spacing slider, text style picker,
  tint picker (none, cream, mint, sky), sound on/off, language switch, live preview. Live CSS
  variables `--font-scale`, `--letter-spacing`, `--reading-font`, `--tint`; persisted. Keep text
  size at 1 or more so the 18px minimum holds.

## Mock AI

`src/mock/buddy.ts`: define a `BuddyClient` interface and a mock that implements it, so a real API
client can replace it. Comment that in production the model proposes and deterministic code
verifies. No network calls.

- `suggestNext(state)`: weakest recent skill first, never the same activity twice in a row. After
  a first correct reading answer it should suggest number sense (demo path).
- `getHint(activityId, attemptCount)` (a language argument is fine): Socratic, more specific on
  attempt 2, never the answer. 3-5 variants, English and Filipino. Reading hints already live on
  each activity; number and trace hints are still to write and must not give the target position.
- 600-900 ms "thinking" delay with a typing indicator. Deterministic.
- Add a test that no hint contains the correct answer.

Answer checking stays in `src/lib/check.ts` as pure functions with unit tests.

## State and rules

Correct answer +15 XP, try-again +5, new text style +3 once per activity, `questProgress` +1 per
completed activity (max 10), streak once per day with one freeze day per week. Store nothing about
a child beyond mock nickname, avatar and anonymous game progress. Add a hidden "Reset demo" action
(long-press the logo on `/welcome`, keyboard reachable too).

## Motion

Screen transitions: forward slides from the right, back from the left, 300ms ease-out; overlays
fade. Sheets and hint bubbles slide up with a dimmed backdrop, tap outside to dismiss. Gentle
spring for XP count-up and star pops. One subtle idle micro-animation per screen. Button press
scale 0.97 for 100ms (done). No shaking, flashing, red error states or timers. Reduced motion turns
transitions into simple fades.

## Demo mode

Main story under 3 minutes: 01, 02, 03, 04, 05, 08, 10, 06, 08, 04, then Friends, Team quest, Me.
Nickname, friend code and consent are pre-filled. Correct answers easy to find; wrong ones lead to
a clear hint. Small "Demo tips" link in the `/welcome` footer listing the tap path.

## PWA

Name and short_name "GabAi", standalone, theme and background `#FAF6EE`, portrait, start_url "./"
(manifest is configured). Precache shell, fonts and mock data so the demo works offline after first
load. "Ready to work offline" toast the first time the service worker is ready. Install prompt hint
on `/welcome`. Lighthouse: installable, Performance 90+, Accessibility 95+. (Newer Lighthouse has
no PWA category, so check installability another way.)

## Build order (remaining)

5. Buddy screen (10), mock client, hints.
6. Number line (06) and handwriting (07).
7. Friends (11), co-play (12), team quest (13), Me (14).
8. Comfort sheet (15) wired to live CSS variables.
9. Motion polish, offline caching, Reset demo, Demo tips.
10. Accessibility pass, Lighthouse run, tests, `docs/README.md` and `docs/DEMO.md`.

## Rules

- Never write dyslexia, dyscalculia or dysgraphia in the UI.
- No free-text chat, leaderboard, location features, real network calls, analytics, external fonts
  or CDNs.
- Name the app "GabAi" everywhere (UI, manifest, title, README).
- Components small and typed. No `any`.
- If a requirement is unclear, make the most reasonable choice and note it in `docs/DECISIONS.md`.

## Done criteria

- `pnpm build`, `pnpm test`, `pnpm lint` pass.
- Installs as a PWA, works offline, main story runs end to end (verify in a real browser at
  390x844; Chrome and Edge are installed).
- No cluttered screens, targets 56x56 or more, at most 3 primary buttons per screen.
- README explains run, build, static hosting deploy, and swapping the mock buddy for a real API.
- Finish with a summary: what was built, what is mocked, what is left, assumptions.
