from fastapi.testclient import TestClient
from app.main import app
from app.security import API_KEY

client = TestClient(app)
HEADERS = {"x-api-key": API_KEY}


def test_ds_analyze_computes_real_statistics():
    prices = [14000, 14100, 14200, 14300, 14400, 14500, 14600]
    arrivals = [1200, 1180, 1150, 1120, 1100, 1080, 1050]
    res = client.post(
        "/ds/analyze",
        headers=HEADERS,
        json={"crop": "chilli", "market": "Guntur", "prices": prices, "arrivals": arrivals},
    )
    assert res.status_code == 200
    stats = res.json()["statistics"]
    assert stats["trend_slope_per_day"] == 100.0
    assert stats["trend_r_squared"] == 1.0
    assert stats["corr_arrivals_vs_price"] < -0.95
