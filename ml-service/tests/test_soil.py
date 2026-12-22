from fastapi.testclient import TestClient

from app.main import app
from app.soil_rules import analyse_crop_health, parse_soil_text

client = TestClient(app)


def test_parse_soil_text():
    sample = "pH 5.4 EC 0.45 Nitrogen 180 Phosphorus 22 Potassium 190"
    parsed = parse_soil_text(sample)
    assert parsed["ph"] == 5.4
    assert parsed["ec"] == 0.45
    assert parsed["n"] == 180.0
    assert parsed["p"] == 22.0
    assert parsed["k"] == 190.0


def test_ocr_unreadable_returns_manual_fallback(monkeypatch):
    monkeypatch.setenv("ML_API_KEY", "test-key")
    res = client.post(
        "/soil/ocr",
        headers={"x-api-key": "test-key"},
        files={"file": ("broken.jpg", b"not-an-image", "image/jpeg")},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["confirmed"] is False
    assert body["manualFallback"] is True
    assert body["values"] == {}


def test_analyse_retest_warning_and_empty_rules(monkeypatch):
    monkeypatch.setenv("ML_API_KEY", "test-key")
    res_empty = analyse_crop_health(
        crop="Tomato",
        leaf_label="Tomato_Early_Blight",
        soil_values={"n": 150, "ph": 5.5},
        test_date_str="2022-01-01",
        rules=[],
    )
    assert res_empty["retestRecommended"] is True
    assert any("No verified soil rules" in m for m in res_empty["missingData"])

    res_rules = client.post(
        "/analyse",
        headers={"x-api-key": "test-key"},
        json={
            "crop": "Tomato",
            "leafLabel": "Tomato_Early_Blight",
            "soilValues": {"n": 150, "ph": 5.5},
            "testDate": "2022-01-01",
            "rules": [{"parameter": "n", "low": 240, "high": 480, "unit": "kg/ha", "source": "ICAR"}],
        },
    )
    assert res_rules.status_code == 200
    data = res_rules.json()
    assert data["retestRecommended"] is True
    assert any("N deficiency" in c["cause"] for c in data["causes"])
