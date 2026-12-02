import logging
import os
from contextlib import asynccontextmanager
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI
from pydantic import BaseModel

load_dotenv()
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434")

log = logging.getLogger("uvicorn.error")


class Health(BaseModel):
    status: Literal["ok", "degraded"]
    service: Literal["ai"] = "ai"
    dependencies: dict[str, Literal["up", "down"]]


async def ollama_up() -> bool:
    try:
        async with httpx.AsyncClient(timeout=2) as client:
            return (await client.get(f"{OLLAMA_URL}/api/tags")).is_success
    except httpx.HTTPError:
        return False


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if not await ollama_up():
        log.warning("Ollama unreachable at %s: template exercises will be used", OLLAMA_URL)
    yield


app = FastAPI(title="Kiddo Quest AI", lifespan=lifespan)


@app.get("/health")
async def health() -> Health:
    # Ollama being down is not a failure: templates cover it.
    return Health(status="ok", dependencies={"ollama": "up" if await ollama_up() else "down"})
