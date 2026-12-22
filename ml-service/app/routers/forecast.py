"""FastAPI routes for 7-day price forecasting and shock detection."""

import json
import os
from datetime import UTC, datetime, timedelta
from pathlib import Path

import joblib
import pandas as pd
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field

from app.features import FEATURE_COLS, make_features
from app.shock import detect_shock, explain_point_forecast
from training.train_price import model_path

router = APIRouter()

MODELS_DIR = Path(os.environ.get("MODELS_DIR", "models"))
ALERT_DIFF_PCT = float(os.environ.get("ALERT_DIFF_PCT", "10"))


def verify_api_key(x_api_key: str = Header(default="")) -> None:
    expected = os.environ.get("ML_API_KEY", "")
    if not expected or x_api_key != expected:
        raise HTTPException(status_code=401, detail="Invalid API key")


class HistoryPoint(BaseModel):
    date: str
    modal_price: float = Field(gt=0)
    arrivals: float = Field(default=0.0, ge=0)
    rainfall_mm: float = Field(default=0.0, ge=0)


class ForecastRequest(BaseModel):
    crop: str
    market: str
    history: list[HistoryPoint]


class ShockRequest(BaseModel):
    history: list[HistoryPoint]


@router.post("/forecast", dependencies=[Depends(verify_api_key)])
def forecast_prices(req: ForecastRequest):
    if len(req.history) < 35:
        raise HTTPException(
            status_code=400,
            detail="Insufficient history: at least 35 days required for forecasting",
        )

    df = pd.DataFrame([h.model_dump() for h in req.history])
    featured = make_features(df).dropna(subset=["price", "lag_28"])
    if featured.empty:
        raise HTTPException(status_code=400, detail="Insufficient continuous history")

    last_date = featured.index.max().to_pydatetime().replace(tzinfo=UTC)
    if (datetime.now(UTC) - last_date).days > 30:
        raise HTTPException(status_code=400, detail="History data is stale (> 30 days old)")

    first_model = model_path(MODELS_DIR, req.crop, req.market, 1)
    if not first_model.exists():
        raise HTTPException(status_code=404, detail="Forecast model not found for crop and market")

    x_latest = featured[FEATURE_COLS].tail(1)
    today_price = float(featured["price"].iloc[-1])
    days = []
    model_version = "1.0.0"
    point_h1 = None

    for h in range(1, 8):
        p = model_path(MODELS_DIR, req.crop, req.market, h)
        if not p.exists():
            raise HTTPException(status_code=404, detail=f"Model missing for horizon {h}")
        bundle = joblib.load(p)
        model_version = bundle.get("version", model_version)
        point = bundle["point"]
        if h == 1:
            point_h1 = point

        mid = float(point.predict(x_latest)[0])
        lo = float(bundle["q"][0.1].predict(x_latest)[0])
        hi = float(bundle["q"][0.9].predict(x_latest)[0])
        low_v, high_v = min(lo, mid, hi), max(lo, mid, hi)
        days.append(
            {
                "date": (last_date + timedelta(days=h)).strftime("%Y-%m-%d"),
                "low": round(max(1.0, low_v), 2),
                "mid": round(max(1.0, mid), 2),
                "high": round(max(1.0, high_v), 2),
            }
        )

    shock_info = detect_shock(featured)
    reasons = explain_point_forecast(point_h1, x_latest) if point_h1 is not None else []
    max_diff_pct = max(
        (abs(d["mid"] - today_price) / today_price * 100.0 for d in days), default=0.0
    )

    metrics = {}
    metrics_file = MODELS_DIR / "price_metrics.json"
    if metrics_file.exists():
        all_m = json.loads(metrics_file.read_text(encoding="utf-8"))
        m_entry = all_m.get(f"{req.crop}::{req.market}", {})
        metrics = {
            "mae": m_entry.get("avg_xgb_mae"),
            "rmse": m_entry.get("avg_xgb_rmse"),
            "coverage": m_entry.get("avg_coverage"),
        }

    return {
        "crop": req.crop,
        "market": req.market,
        "dataDate": last_date.strftime("%Y-%m-%d"),
        "modelName": "XGBoost + LightGBM Quantile",
        "modelVersion": model_version,
        "metrics": metrics,
        "days": days,
        "shock": shock_info["shock"] or (max_diff_pct >= ALERT_DIFF_PCT),
        "shockDetail": shock_info,
        "forecastAlertPct": round(max_diff_pct, 2),
        "reasons": reasons,
    }


@router.post("/shock", dependencies=[Depends(verify_api_key)])
def check_shock(req: ShockRequest):
    df = pd.DataFrame([h.model_dump() for h in req.history])
    featured = make_features(df).dropna(subset=["price"])
    return detect_shock(featured)
