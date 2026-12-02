# Three D (working title)

A gamified web-mobile learning app for young children, organized by skills (number line,
sound-letter matching, letter tracing). Supervisors see plain-language progress insights.
It is **not a diagnostic tool**.

## Layout

| Path | What |
| --- | --- |
| `frontend/web` | Vite + React + TypeScript + Tailwind PWA |
| `backend/api` | Express + TypeScript API |
| `packages/shared` | zod schemas shared by web and api |
| `backend/ai` | FastAPI service, managed with uv |

Requests flow browser → Express → FastAPI → Ollama. In development the browser calls `/api`
on the Vite server, which forwards to Express.

## Prerequisites

- Node 22.12 or newer
- pnpm: `npm install -g pnpm`
- [uv](https://docs.astral.sh/uv/): `winget install astral-sh.uv` (Windows) or see the uv docs.
  Open a new terminal afterwards.
- Docker Desktop, running
- Optional: [Ollama](https://ollama.com) with `ollama pull qwen2.5:7b`

## Quick start

```sh
pnpm install
docker compose up -d
pnpm dev
```

On Windows you can instead start Docker Desktop and run `run.bat`, which opens Windows Terminal
with the frontend and backend in two panes.

Open http://localhost:5173. In a second terminal, `pnpm smoke` checks every health endpoint.

| Service | URL |
| --- | --- |
| web | http://localhost:5173 |
| api | http://127.0.0.1:3001 |
| ai | http://127.0.0.1:8008 |

## Configuration

Defaults work without any env files. To change a value, copy the matching `.env.example` to
`.env` in the same folder: root (Postgres), `backend/api`, `frontend/web`, `backend/ai`
(`OLLAMA_URL`, `OLLAMA_MODEL`).

If Ollama is not reachable, the ai service logs a warning at startup and keeps running.

## Tests

```sh
pnpm test
pnpm typecheck
```

## Decisions

- `pnpm dev` is `pnpm -r --parallel dev`; `backend/ai` has a small `package.json` so it joins in.
- Postgres is started separately with `docker compose up -d`. It listens on port 5433 so it does not clash with a locally installed PostgreSQL on 5432.
- `packages/shared` is consumed as TypeScript source, with no build step.
- All dev servers listen on this machine only.
- The ai service uses port 8008, because 8000 is commonly taken by other local containers.
- The Lexend font is bundled, so it also works offline.
