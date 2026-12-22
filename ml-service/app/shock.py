"""Price-shock detection (Isolation Forest) and SHAP feature explanations."""

import numpy as np
import pandas as pd
import shap
from sklearn.ensemble import IsolationForest

PLAIN_FEATURE_LABELS = {
    "price": "today's price",
    "lag_0": "latest price",
    "lag_1": "yesterday's price",
    "lag_3": "price 3 days ago",
    "lag_7": "price 1 week ago",
    "lag_14": "price 2 weeks ago",
    "lag_28": "price 4 weeks ago",
    "mean_7": "7-day average price",
    "std_7": "7-day price volatility",
    "mean_14": "14-day average price",
    "std_14": "14-day price volatility",
    "mean_30": "30-day average price",
    "std_30": "30-day price volatility",
    "arrivals_7": "7-day market arrivals",
    "rain_7": "7-day district rainfall",
    "month": "seasonal month",
    "dow": "day of week",
}


def detect_shock(featured_df: pd.DataFrame) -> dict:
    cols = ["price", "arrivals_7", "rain_7"]
    z = featured_df[cols].copy()
    z["ret"] = featured_df["price"].pct_change(fill_method=None)
    z["ret_7"] = featured_df["price"].pct_change(7, fill_method=None)
    z = z.dropna()

    if len(z) < 10:
        return {
            "shock": False,
            "pctChange1d": 0.0,
            "pctChange7d": 0.0,
            "explanation": "Insufficient history for shock detection",
        }

    iso = IsolationForest(contamination=0.03, random_state=42)
    iso.fit(z)
    preds = iso.predict(z)
    is_shock = bool(preds[-1] == -1)
    pct_1d = float(z["ret"].iloc[-1] * 100.0)
    pct_7d = float(z["ret_7"].iloc[-1] * 100.0)

    if is_shock:
        direction = "surge" if pct_1d >= 0 else "drop"
        explanation = (
            f"Unusual price {direction} detected ({pct_1d:+.1f}% in 1 day, "
            f"{pct_7d:+.1f}% in 7 days) relative to recent arrivals and rainfall."
        )
    else:
        explanation = "Price movement is within recent normal range."

    return {
        "shock": is_shock,
        "pctChange1d": round(pct_1d, 2),
        "pctChange7d": round(pct_7d, 2),
        "explanation": explanation,
    }


def explain_point_forecast(point_model, x_latest: pd.DataFrame, top_k: int = 3) -> list[dict]:
    explainer = shap.TreeExplainer(point_model)
    values = explainer.shap_values(x_latest)
    arr = np.asarray(values)
    if arr.ndim == 2:
        arr = arr[0]
    pairs = sorted(zip(x_latest.columns, arr), key=lambda t: -abs(float(t[1])))[:top_k]
    return [
        {
            "feature": PLAIN_FEATURE_LABELS.get(feat, feat),
            "rawFeature": feat,
            "effect": round(float(val), 2),
        }
        for feat, val in pairs
    ]
