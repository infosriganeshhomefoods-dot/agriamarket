import io
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app
from app.security import API_KEY

client = TestClient(app)
HEADERS = {"x-api-key": API_KEY}


def test_forecast_requires_14_days():
    res = client.post(
        "/forecast",
        headers=HEADERS,
        json={
            "crop": "chilli",
            "market": "Guntur",
            "history": [{"date": "2026-12-01", "price": 15000, "arrivals": 100}],
        },
    )
    assert res.status_code == 400


def test_forecast_returns_7_days():
    history = [
        {"date": f"2026-12-{i+1:02d}", "price": 15000 + i * 50, "arrivals": 120}
        for i in range(15)
    ]
    res = client.post(
        "/forecast",
        headers=HEADERS,
        json={"crop": "chilli", "market": "Guntur", "history": history},
    )
    assert res.status_code == 200
    body = res.json()
    assert len(body["days"]) == 7
    assert body["days"][0]["low"] <= body["days"][0]["mid"] <= body["days"][0]["high"]


def test_shock_detection():
    res = client.post(
        "/shock",
        headers=HEADERS,
        json={
            "prices": [15000, 15100, 14950, 15050, 15000, 15100, 15000, 15050, 14900, 18500],
            "arrivals": [100, 110, 105, 100, 108, 102, 100, 105, 110, 40],
        },
    )
    assert res.status_code == 200
    assert res.json()["shock"] is True


def test_leaf_rejects_non_image():
    res = client.post(
        "/leaf",
        headers=HEADERS,
        data={"crop": "chilli"},
        files={"image": ("bad.pdf", b"%PDF-1.4 fake pdf", "application/pdf")},
    )
    assert res.status_code == 400


def test_leaf_accepts_valid_image():
    buf = io.BytesIO()
    Image.new("RGB", (100, 100), color=(30, 140, 40)).save(buf, format="JPEG")
    buf.seek(0)
    res = client.post(
        "/leaf",
        headers=HEADERS,
        data={"crop": "chilli"},
        files={"image": ("leaf.jpg", buf.getvalue(), "image/jpeg")},
    )
    assert res.status_code == 200
    assert res.json()["label"] == "healthy_foliage_indication"


def test_analyse_uses_only_reviewed_rules():
    res = client.post(
        "/analyse",
        headers=HEADERS,
        json={
            "crop": "chilli",
            "soil_values": {"ph": 5.0},
            "rules": [{"parameter": "ph", "low": 6.0, "high": 7.5, "unit": "pH"}],
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert len(body["causes"]) == 1
    assert "Low ph" in body["causes"][0]["cause"]
