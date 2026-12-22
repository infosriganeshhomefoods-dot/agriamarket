from fastapi.testclient import TestClient
from app.main import app, API_KEY

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_requires_api_key():
    res = client.get("/secure-ping")
    assert res.status_code == 401


def test_accepts_valid_api_key():
    res = client.get("/secure-ping", headers={"x-api-key": API_KEY})
    assert res.status_code == 200
    assert res.json()["authenticated"] is True
