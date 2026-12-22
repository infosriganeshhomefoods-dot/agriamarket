from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "service": "ml-service"}


def test_protected_health_requires_key(monkeypatch):
    monkeypatch.setenv("ML_API_KEY", "test-secret-key")
    res_no_key = client.get("/health/protected")
    assert res_no_key.status_code == 401

    res_ok = client.get("/health/protected", headers={"x-api-key": "test-secret-key"})
    assert res_ok.status_code == 200
    assert res_ok.json()["auth"] == "verified"
