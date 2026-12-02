from fastapi.testclient import TestClient

from app import main


def test_health_stays_ok_without_ollama(monkeypatch):
    monkeypatch.setattr(main, "OLLAMA_URL", "http://127.0.0.1:1")
    body = TestClient(main.app).get("/health").json()
    assert body == {"status": "ok", "service": "ai", "dependencies": {"ollama": "down"}}
