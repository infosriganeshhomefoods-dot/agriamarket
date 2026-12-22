import json
from datetime import UTC, datetime, timedelta

import numpy as np
import pandas as pd
from fastapi.testclient import TestClient

from app.features import make_features
from app.main import app
from app.routers import forecast as forecast_router
from training.train_price import train_crop_market

client = TestClient(app)


def _demo_series(days: int = 90) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    base_date = datetime.now(UTC).date() - timedelta(days=days - 1)
    dates = [base_date + timedelta(days=i) for i in range(days)]
    prices = 2000 + np.cumsum(rng.normal(0, 25, size=days))
    prices = np.clip(prices, 800, 4500)
    return pd.DataFrame(
        {
            "date": [d.strftime("%Y-%m-%d") for d in dates],
            "modal_price": np.round(prices, 2),
            "arrivals": np.round(100 + rng.uniform(0, 50, size=days), 1),
            "rainfall_mm": np.round(rng.uniform(0, 8, size=days), 1),
        }
    )


def test_make_features_no_future_leakage():
    df = _demo_series(45)
    featured = make_features(df)
    assert featured["lag_1"].iloc[-1] == featured["price"].iloc[-2]
    assert featured["lag_7"].iloc[-1] == featured["price"].iloc[-8]


def test_train_and_forecast_endpoints(tmp_path, monkeypatch):
    monkeypatch.setenv("ML_API_KEY", "test-key")
    monkeypatch.setattr(forecast_router, "MODELS_DIR", tmp_path)

    df = _demo_series(90)
    result = train_crop_market(df, "Tomato", "Madanapalle", tmp_path)
    assert result["kept_existing"] is False
    assert result["avg_xgb_mae"] >= 0
    assert (tmp_path / "price_metrics.json").exists()

    # Keep existing model if a worse MAE is recorded in price_metrics.json
    metrics_path = tmp_path / "price_metrics.json"
    saved = json.loads(metrics_path.read_text(encoding="utf-8"))
    saved["Tomato::Madanapalle"]["avg_xgb_mae"] = 0.01
    metrics_path.write_text(json.dumps(saved), encoding="utf-8")
    retrain = train_crop_market(df, "Tomato", "Madanapalle", tmp_path)
    assert retrain["kept_existing"] is True

    # Missing model returns 404
    history = df.to_dict(orient="records")
    missing_res = client.post(
        "/forecast",
        headers={"x-api-key": "test-key"},
        json={"crop": "Onion", "market": "Kurnool", "history": history},
    )
    assert missing_res.status_code == 404

    # Short history refused with 400
    short_res = client.post(
        "/forecast",
        headers={"x-api-key": "test-key"},
        json={"crop": "Tomato", "market": "Madanapalle", "history": history[:10]},
    )
    assert short_res.status_code == 400

    # Valid forecast returns 7 days with low, mid, high, shock, reasons
    ok_res = client.post(
        "/forecast",
        headers={"x-api-key": "test-key"},
        json={"crop": "Tomato", "market": "Madanapalle", "history": history},
    )
    assert ok_res.status_code == 200
    body = ok_res.json()
    assert len(body["days"]) == 7
    for day in body["days"]:
        assert day["low"] <= day["mid"] <= day["high"]
    assert isinstance(body["reasons"], list)

    shock_res = client.post(
        "/shock",
        headers={"x-api-key": "test-key"},
        json={"history": history},
    )
    assert shock_res.status_code == 200
    assert "shock" in shock_res.json()
