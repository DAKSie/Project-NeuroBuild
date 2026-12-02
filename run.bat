@echo off
rem Start Docker Desktop first. Opens Windows Terminal with the frontend on the left and the backend (api + ai) on the right.
cd /d "%~dp0"

for %%c in (wt pnpm uv docker) do (
    where %%c >nul 2>nul || (
        echo %%c was not found. See the Prerequisites in README.md, then open a new terminal.
        pause
        exit /b 1
    )
)

if not exist node_modules (
    call pnpm install || (pause & exit /b 1)
)

wt -w new --title Frontend -d "%~dp0." cmd /k "pnpm --filter @kiddo/web dev" ; split-pane -V --title Backend -d "%~dp0." cmd /k "docker compose up -d & pnpm --parallel --filter @kiddo/api --filter @kiddo/ai dev"
