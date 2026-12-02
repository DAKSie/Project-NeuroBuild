# CLAUDE.md

Guidance for AI coding agents working in this repository. Read fully before changing code. If something is ambiguous, pick the simplest option and record it under "Decisions" at the bottom.

## 1. Project summary

A learning website where users take **courses** made of short **activities**. Courses are either **premade** or **generated** by a local LLM (Ollama) from a user description and tracked activity. All generated content is built for **text-to-speech (TTS)** playback. The site also has a **social layer** (friends, chat, nearby learners, challenge lobbies).

Core ideas:
1. **Question reuse:** before storing a generated question, Ollama compares it against existing questions. If a similar one exists, reuse it for the new user instead of inserting a duplicate.
2. **Activity tracking** drives course generation and progress assistance.
3. **Three activity formats:** story, typing racer, voice match.
4. **Social:** friends, 1:1 and group chat, proximity matching, streaks, challenge lobbies.

### Current repo context
- `CLAUDE.md` is the agentic coding reference for the target system; `README.md` covers app initialization and user-facing setup.
- Current Step 1 scaffold uses root package `kiddo-quest` (`@kiddo/*` workspace scope, PWA title `Kiddo Quest`, working title `Three D` in `README.md`).

## 2. Architecture

```
Frontend                         Backend                        Database (PostgreSQL)
Landing page                                                    User
   |                                                            Question
Courses (premade | generated) --> API --> Ollama                Course, Activity, Attempt
   |                                  |-> Generate courses      Friendship, Message, Lobby ...
User description ------------------>  |-> User progress assist
                                      |-> Similarity check --> Question table (reuse or insert)
```

Request flow: **Browser -> Express API -> Ollama (and audio service)**. The browser never calls Ollama directly. Only the API talks to the database.

### Suggested stack (assumption, see Decisions)
- Monorepo, pnpm workspaces: `apps/web`, `apps/api`, `services/audio`, `packages/shared`
- Web: Vite + React + TypeScript + Tailwind
- API: Express + TypeScript + zod + Prisma + Socket.IO (chat, lobbies)
- DB: PostgreSQL with `pgvector` (docker-compose)
- LLM: Ollama on the host (`OLLAMA_URL`, `OLLAMA_MODEL`, `OLLAMA_EMBED_MODEL` in env)
- Audio: small FastAPI service with numpy/scipy (and librosa if needed)
- Shared zod schemas live in `packages/shared`; web and api both import from there

### Current repository layout (Step 1 scaffold)
- Monorepo (`pnpm-workspace.yaml`: `apps/*`, `packages/*`, `services/*`; Node `>=22.12`, `pnpm@12.25.1`, shared `tsconfig.base.json`).
- Request flow in dev: **Browser -> Vite (`/api` proxy) -> Express API (`apps/api`, `127.0.0.1:3001`) -> FastAPI AI service (`services/ai`, `127.0.0.1:8008`) -> Ollama (`127.0.0.1:11434`)**.
- `apps/web` (`@kiddo/web`): Vite 8 + React 19 + TypeScript 7 + Tailwind CSS v4 (`@tailwindcss/vite`) + `vite-plugin-pwa` + `@fontsource/lexend`. Runs on `http://localhost:5173`, proxies `/api` to `API_PROXY_TARGET` (stripping `/api`), serves `public/health` and `public/icon.svg`, and displays health status in `src/App.tsx`.
- `apps/api` (`@kiddo/api`): Express 5 + TypeScript 7 + Zod v4 (`tsx watch` in dev) on `127.0.0.1:3001`. Currently exposes `GET /health` checking `${AI_URL}/health` via `healthSchema` (`status: "ok" | "degraded"`). Prisma and Socket.IO are not installed yet.
- `packages/shared` (`@kiddo/shared`): consumed directly as TypeScript source (`exports: "./src/index.ts"`, no build step); currently exports Zod v4 `healthSchema` and `Health` type.
- `services/ai` (`@kiddo/ai` / `kiddo-ai`): Python `>=3.12` FastAPI + Uvicorn + httpx + Pydantic service managed with `uv`, with a `package.json` wrapper for `pnpm -r`. Listens on `127.0.0.1:8008` and exposes `GET /health` checking `${OLLAMA_URL}/api/tags` (returns `status: "ok"` with `dependencies.ollama` as `"up"` or `"down"`). `services/audio` does not exist yet.
- `scripts/smoke.mjs`: verifies `GET /health` across `web`, `api`, `ai`, and `web -> api -> ai` (`/api/health`).
- `docker-compose.yml`: runs `postgres:17-alpine` on `127.0.0.1:${POSTGRES_PORT:-5433}:5432` (default user/password/db `kiddo`); `pgvector` is not configured yet.

## 3. Hard rules for AI features

1. **The LLM never judges correctness.** Typed-text correctness and voice-match scores are computed by deterministic code.
2. **Strict JSON only.** Every LLM output uses JSON-schema structured output, validated with zod plus domain checks. On failure: retry once, then fall back to a pre-written template. Users never see unvalidated LLM text.
3. **If Ollama is unreachable**, the app still works using premade courses and template activities, and logs that it is in fallback mode.
4. **Privacy:** never send real names, emails, locations, or chat content to the LLM. Use user IDs or nicknames only.
5. **No ML training.** Use existing models for inference only.

## 4. Question similarity and reuse

Goal: avoid storing near-duplicate generated questions and reuse existing ones across users.

Pipeline for each newly generated question:
1. Normalize text (lowercase, trim, strip punctuation).
2. Compute an embedding (Ollama embedding model) and store it in a `pgvector` column on `Question`.
3. Query nearest neighbors filtered by same `format`, `language`, and `level` band.
4. If cosine similarity >= `SIMILARITY_THRESHOLD` (env, default 0.90): **do not insert**. Return the existing question ID to the user and record an `Attempt` against it.
5. Optional second pass: ask Ollama for a strict-JSON verdict `{ "duplicate": boolean, "reason": string }` only for borderline scores (e.g. 0.85 to 0.90). The embedding score decides clear cases.
6. Otherwise insert the new question with `source = 'llm'`, `validated = true`.

Keep the threshold, band filter, and borderline range configurable. Add unit tests with a fake embedder for: exact duplicate, near duplicate, different format, below threshold.

## 5. Activity formats

All activities carry `ttsText` so any content can be spoken. Language is configurable per course.

### 5.1 Story with small talk
- Short story (3 to 6 sentences) followed by a conversational question to the user, e.g. a farm story ending in "What animal do you have at home?"
- Answer types: free text, voice, or multiple choice, per question.
- Free-text small talk has no wrong answer. It is stored as an engagement signal and may be used (without personal details) to personalize later stories.
- Comprehension checks, if present, are graded by code against stored answers.

### 5.2 Slow typing racer
- Target sentence is shown character by character: **white = not yet typed, green = correct, red = wrong**.
- Deliberately slow pace: no timer pressure by default; pace is an optional setting.
- Correctness is computed per character on the client and re-verified on the server from submitted keystroke log (`{ char, t }[]`).
- Store accuracy, error positions, and pace as attempt data.
- The sentence is also played through TTS on request.

### 5.3 Voice match (speak like the TTS)
- Play TTS for the target sentence, then record the user via `MediaRecorder`.
- Send audio to `services/audio`, which returns a **similarity score** between the user's recording and the TTS reference.
- Note on FFT: a raw FFT compares frequency content only and is weak for speech because of speaker, pitch, and timing differences. Plan: use FFT as the base for **MFCC features**, align with **DTW** (dynamic time warping), and score on rhythm and pronunciation similarity, not identical voice. Optionally add a speech-to-text pass and compare the transcript to the target text.
- Scores are shown as friendly feedback (e.g. stars), never as a pass/fail on the person's voice.
- Do not store raw audio longer than needed. Default: process and discard. Any retention requires explicit user consent.

## 6. Courses and progress

- `Course` has `source: premade | generated`. Landing page lists premade courses and a "make my own" flow that takes a user description.
- Generated course = ordered activities, each with a format, level, and `ttsText`. Questions go through the reuse pipeline in section 4.
- Progress tracking: store every `Attempt` (activity, correct/score, duration, payload JSON). A deterministic rule engine decides the weak area and next activity. Ollama may phrase explanations and encouragement from structured stats, but does not decide what is weak.
- Skill level per user per topic is a numeric rating updated from attempts (simple Elo-like or BKT). This level is used by social matching and lobbies.

## 7. Social features

### Friends and chat
- Friend requests (send, accept, decline, remove, block).
- Messaging, 1:1 and group, over WebSocket with persisted history.
- **Chat streaks:** primarily 1:1. A streak increments when both users send at least one message in a calendar day (user timezone) and resets after a missed day. Group chats do not have streaks unless added later.

### Proximity discovery
- Show nearby users with the same interest and a similar skill level.
- Location is **opt-in**. Store coarse location only (geohash or rounded coordinates), never exact. Let users turn it off and delete it.
- Match score combines distance, shared interests, and skill-level gap. Never expose another user's exact location.

### Challenge lobby
- Host creates a lobby and invites friends.
- Restriction mode: **None** (anyone invited can join) or **Auto-restrict** (a button that limits joiners to host skill level +/- `LOBBY_SKILL_RANGE`, configurable).
- Server enforces restrictions on join; the client UI only reflects them.
- Lobby states: open, in progress, finished. Results are stored per participant.
- Rate limit and moderate chat; provide report and block actions.

## 8. Data model outline (Prisma)

`User` (nickname, avatar, settings), `Course`, `Activity`, `Question` (format, language, level, contentJson, ttsText, embedding, source, validated), `Attempt`, `SkillLevel` (userId, topic, rating), `Friendship`, `Conversation`, `ConversationMember`, `Message`, `Streak`, `Lobby`, `LobbyMember`, `Report` or `Insight` (optional progress summaries).

Use migrations for every schema change. Never edit applied migrations.

## 9. API conventions

- All input validated with zod from `packages/shared`.
- Auth: email + password with JWT is fine to start; hash with argon2 or bcrypt.
- Rate limit all routes, with tighter limits on generation, audio upload, and chat.
- Consistent error shape: `{ error: { code, message } }`.
- Never trust client-computed scores; recompute on the server.

## 10. Frontend conventions

- Mobile-first, large touch targets, readable font (Lexend or similar), high contrast, no flashing, color is never the only signal (typing racer also uses underline or icon for correct/wrong).
- TTS via Web Speech API in the browser by default; server-side TTS is optional later.
- Accessible controls: keyboard navigable, captions for audio, respects reduced motion.
- Current setup: `@fontsource/lexend` (400, 700) is bundled offline in `apps/web/src/main.tsx` and mapped to `--font-sans` in `apps/web/src/index.css`; `vite-plugin-pwa` configures `navigateFallbackDenylist: [/^\/api/, /^\/health$/]`.

## 11. Testing and quality

- Unit tests: question similarity logic, typing correctness checker, audio scoring on fixture files, lobby restriction rules, streak calculation, LLM output validators.
- Smoke script that hits every health endpoint (`GET /health` on each service).
- Lint and typecheck must pass before any commit.
- Current checks: `services/ai/tests/test_health.py` (`uv run pytest -q` via `pnpm test`), `pnpm typecheck` (`apps/web`, `apps/api`, `packages/shared`), and `pnpm smoke` (`scripts/smoke.mjs`). No lint script is configured yet.

## 12. Commands

```
pnpm install
docker compose up -d        # postgres (pgvector)
pnpm db:migrate && pnpm db:seed
pnpm dev                    # web + api + audio service
pnpm test
pnpm smoke
```

Copy `.env.example` to `.env` in each app. Required: `DATABASE_URL`, `JWT_SECRET`, `OLLAMA_URL`, `OLLAMA_MODEL`, `OLLAMA_EMBED_MODEL`, `SIMILARITY_THRESHOLD`, `LOBBY_SKILL_RANGE`.

### Current scripts and env defaults
- Root `package.json` scripts: `pnpm dev` (`pnpm -r --parallel dev`), `pnpm test` (`pnpm -r test`), `pnpm typecheck` (`pnpm -r typecheck`), `pnpm smoke` (`node scripts/smoke.mjs`). `db:migrate` and `db:seed` are not added yet.
- Workspace `.env.example` files (defaults work without creating `.env` files):
  - Root `.env.example`: `POSTGRES_USER=kiddo`, `POSTGRES_PASSWORD=kiddo`, `POSTGRES_DB=kiddo`, `POSTGRES_PORT=5433`
  - `apps/web/.env.example`: `API_PROXY_TARGET=http://127.0.0.1:3001`
  - `apps/api/.env.example`: `PORT=3001`, `AI_URL=http://127.0.0.1:8008`
  - `services/ai/.env.example`: `OLLAMA_URL=http://127.0.0.1:11434`, `OLLAMA_MODEL=qwen2.5:7b`

## 13. Build order (commit after each step, keep the app runnable)

1. Monorepo scaffold, docker-compose, env files, README, health checks
2. Prisma schema, migrations, seed (premade course and templates)
3. Auth, courses list, template-based activities, answer checking
4. Ollama course generation with validation and fallback
5. Question embeddings and similarity reuse
6. Story, typing racer, then voice match activities
7. Progress tracking, skill levels, progress assistant
8. Friends and chat, then streaks
9. Proximity discovery
10. Challenge lobbies with skill restriction

Do not build features outside this order without asking.

Status: Step 1 is implemented (`apps/web`, `apps/api`, `services/ai`, `packages/shared`, `docker-compose.yml`, `scripts/smoke.mjs`, `README.md`); Steps 2–10 are pending.

## 14. Do not

- Do not let the LLM decide correctness, skill weakness, or lobby eligibility.
- Do not send personal data or chat content to the LLM.
- Do not store exact locations or raw voice recordings by default.
- Do not call Ollama or the database from the browser.
- Do not add new dependencies without noting why in the PR or README.

## Decisions

Record assumptions here as you make them. Starting assumptions:
- Stack in section 2 is a suggestion; change it only with a note here.
- `pgvector` is used for similarity search instead of a separate vector DB.
- Voice match scores rhythm and pronunciation similarity (MFCC + DTW), not identical voice.
- `services/ai` (FastAPI via `uv`) runs on port `8008` (avoiding port `8000` conflicts) with a `package.json` wrapper so `pnpm -r --parallel dev` and `pnpm -r test` manage it alongside JS workspaces; `services/audio` is not created yet.
- Postgres runs on `127.0.0.1:5433` (`postgres:17-alpine` in `docker-compose.yml`) to avoid clashing with a local PostgreSQL on `5432`; `pgvector` and Prisma are not added yet.
- `packages/shared` (`@kiddo/shared`) is consumed directly as TypeScript source with no build step.
- All dev servers bind to loopback (`127.0.0.1` / `localhost`) only, and defaults work without `.env` files.
- `@fontsource/lexend` is bundled locally in `apps/web` for offline PWA support.
- `CLAUDE.md` remains the agentic coding guide for the full target architecture, while `README.md` documents app initialization and current user-facing setup (`Three D` / `Kiddo Quest`).
