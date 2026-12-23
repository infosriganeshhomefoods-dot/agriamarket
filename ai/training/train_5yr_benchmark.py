"""Train & evaluate Naive, ARIMA, Random Forest, XGBoost, LightGBM Quantile,
Isolation Forest, and SHAP on the 5-year AP & Telangana historical dataset.

Outputs:
- ai/models/benchmark_5yr_results.json
- powerbi/data/FactForecastMetrics.csv
- powerbi/data/FactPriceShocks.csv
"""

from __future__ import annotations

import json
import warnings
from datetime import datetime, timezone
from pathlib import Path

import lightgbm as lgb
import numpy as np
import pandas as pd
import shap
from sklearn.ensemble import IsolationForest, RandomForestRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error
from statsmodels.tsa.arima.model import ARIMA
from xgboost import XGBRegressor

warnings.filterwarnings("ignore")

ROOT = Path(__file__).resolve().parents[2]
PARQUET_PATH = ROOT / "ai" / "data" / "processed" / "hf_ap_ts_5yr_2021_2026.parquet"
WX_AP_PATH = ROOT / "ai" / "data" / "interim" / "weather_ap_5yr.csv"
WX_TS_PATH = ROOT / "ai" / "data" / "interim" / "weather_ts_5yr.csv"
PBI_DATA_DIR = ROOT / "powerbi" / "data"
OUT_JSON = ROOT / "ai" / "models" / "benchmark_5yr_results.json"

HORIZON = 7


def load_weather() -> pd.DataFrame:
    ap = pd.read_csv(WX_AP_PATH)
    ap["state"] = "Andhra Pradesh"
    ap = ap.rename(columns={"rainfall_mm": "rain_mm"})[["date", "state", "district", "temp_max", "temp_min", "rain_mm"]]
    ts = pd.read_csv(WX_TS_PATH)[["date", "state", "district", "temp_max", "temp_min", "rain_mm"]]
    wx = pd.concat([ap, ts], ignore_index=True)
    wx["date"] = pd.to_datetime(wx["date"])
    return wx


def build_series_features(daily: pd.DataFrame) -> pd.DataFrame:
    d = daily.sort_values("date").set_index("date").asfreq("D")
    d["is_observed"] = d["modal_price"].notna().astype(int)
    d["price"] = d["modal_price"].ffill(limit=7)
    d["rain_mm"] = d["rain_mm"].fillna(0.0)
    d["temp_max"] = d["temp_max"].ffill().bfill()

    for lag in (1, 3, 7, 14, 28):
        d[f"lag_{lag}"] = d["price"].shift(lag)
    for w in (7, 14, 30):
        d[f"mean_{w}"] = d["price"].rolling(w, min_periods=3).mean()
        d[f"std_{w}"] = d["price"].rolling(w, min_periods=3).std().fillna(0.0)
    d["rain_7"] = d["rain_mm"].rolling(7, min_periods=1).sum()
    d["temp_max_7"] = d["temp_max"].rolling(7, min_periods=1).mean()
    d["month"] = d.index.month
    d["dow"] = d.index.dayofweek
    d["target"] = d["modal_price"].shift(-HORIZON)
    return d


def run_benchmark() -> dict:
    PBI_DATA_DIR.mkdir(parents=True, exist_ok=True)
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)

    df = pd.read_parquet(PARQUET_PATH)
    df["date"] = pd.to_datetime(df["arrival_date"])
    wx = load_weather()
    state_wx = wx.groupby(["state", "date"], as_index=False)[["temp_max", "temp_min", "rain_mm"]].median()

    daily_all = (
        df.groupby(["state", "normalized_commodity", "date"], as_index=False)["modal_price"]
        .median()
        .merge(state_wx, on=["state", "date"], how="left")
    )

    feature_cols = [
        "price", "lag_1", "lag_3", "lag_7", "lag_14", "lag_28",
        "mean_7", "std_7", "mean_14", "std_14", "mean_30", "std_30",
        "rain_7", "temp_max_7", "month", "dow",
    ]

    metrics_rows = []
    shock_rows = []
    shap_summary = []

    for (state, crop), grp in daily_all.groupby(["state", "normalized_commodity"]):
        feat = build_series_features(grp)
        clean = feat.dropna(subset=feature_cols + ["target"]).copy()
        if len(clean) < 120:
            continue

        cut = int(len(clean) * 0.8)
        tr = clean.iloc[: max(1, cut - HORIZON)]
        te = clean.iloc[cut:]
        X_tr, y_tr = tr[feature_cols], tr["target"].values
        X_te, y_te = te[feature_cols], te["target"].values

        # 1. Naive baseline (price on forecast origin day)
        naive_pred = te["price"].values
        metrics_rows.append({
            "state": state, "crop": crop, "horizon_days": HORIZON, "model": "Naive",
            "train_rows": int(len(tr)), "test_rows": int(len(te)),
            "mae": round(float(mean_absolute_error(y_te, naive_pred)), 2),
            "rmse": round(float(root_mean_squared_error(y_te, naive_pred)), 2),
            "coverage_80": None,
        })
        naive_mae = metrics_rows[-1]["mae"]

        # 2. ARIMA(1,1,1) rolling-origin 1-step/h-step benchmark (fast fit on train)
        try:
            arima_fit = ARIMA(tr["price"].values, order=(1, 1, 1)).fit()
            arima_fc = arima_fit.forecast(steps=len(te))
            metrics_rows.append({
                "state": state, "crop": crop, "horizon_days": HORIZON, "model": "ARIMA",
                "train_rows": int(len(tr)), "test_rows": int(len(te)),
                "mae": round(float(mean_absolute_error(y_te, arima_fc)), 2),
                "rmse": round(float(root_mean_squared_error(y_te, arima_fc)), 2),
                "coverage_80": None,
            })
        except Exception:
            pass

        # 3. Random Forest
        rf = RandomForestRegressor(n_estimators=120, max_depth=8, random_state=42, n_jobs=-1)
        rf.fit(X_tr, y_tr)
        rf_pred = rf.predict(X_te)
        metrics_rows.append({
            "state": state, "crop": crop, "horizon_days": HORIZON, "model": "RandomForest",
            "train_rows": int(len(tr)), "test_rows": int(len(te)),
            "mae": round(float(mean_absolute_error(y_te, rf_pred)), 2),
            "rmse": round(float(root_mean_squared_error(y_te, rf_pred)), 2),
            "coverage_80": None,
        })

        # 4. XGBoost
        xgb = XGBRegressor(n_estimators=250, learning_rate=0.05, max_depth=5, subsample=0.8, random_state=42)
        xgb.fit(X_tr, y_tr)
        xgb_pred = xgb.predict(X_te)
        metrics_rows.append({
            "state": state, "crop": crop, "horizon_days": HORIZON, "model": "XGBoost",
            "train_rows": int(len(tr)), "test_rows": int(len(te)),
            "mae": round(float(mean_absolute_error(y_te, xgb_pred)), 2),
            "rmse": round(float(root_mean_squared_error(y_te, xgb_pred)), 2),
            "coverage_80": None,
        })

        # 5. LightGBM Quantile (10%, 50%, 90%)
        q_models = {}
        for alpha in (0.1, 0.5, 0.9):
            qm = lgb.LGBMRegressor(objective="quantile", alpha=alpha, n_estimators=250, learning_rate=0.05, random_state=42, verbose=-1)
            qm.fit(X_tr, y_tr)
            q_models[alpha] = qm
        q_lo = q_models[0.1].predict(X_te)
        q_mid = q_models[0.5].predict(X_te)
        q_hi = q_models[0.9].predict(X_te)
        cov = float(np.mean((y_te >= q_lo) & (y_te <= q_hi)))
        metrics_rows.append({
            "state": state, "crop": crop, "horizon_days": HORIZON, "model": "LightGBM_Quantile",
            "train_rows": int(len(tr)), "test_rows": int(len(te)),
            "mae": round(float(mean_absolute_error(y_te, q_mid)), 2),
            "rmse": round(float(root_mean_squared_error(y_te, q_mid)), 2),
            "coverage_80": round(cov * 100.0, 2),
        })

        # SHAP explanation for latest test observation
        explainer = shap.TreeExplainer(xgb)
        sv = explainer.shap_values(X_te.tail(1))[0]
        top_drivers = sorted(zip(feature_cols, sv), key=lambda t: -abs(t[1]))[:3]
        shap_summary.append({
            "state": state,
            "crop": crop,
            "naive_mae": naive_mae,
            "top_drivers": [{"feature": f, "shap_value": round(float(v), 2)} for f, v in top_drivers],
        })

        # 6. Isolation Forest price-shock detection
        z = feat[["price", "rain_7", "std_7"]].copy()
        z["ret_1d"] = feat["price"].pct_change().fillna(0.0)
        z["ret_7d"] = feat["price"].pct_change(7).fillna(0.0)
        z = z.dropna()
        iso = IsolationForest(contamination=0.03, random_state=42)
        flags = iso.fit_predict(z) == -1
        shocks = z[flags].tail(25)
        top_driver_str = ", ".join(f"{f} ({v:+.1f})" for f, v in top_drivers)
        for dt_idx, r in shocks.iterrows():
            shock_rows.append({
                "date": dt_idx.strftime("%Y-%m-%d"),
                "state": state,
                "crop": crop,
                "modal_price": round(float(r["price"]), 2),
                "ret_1d_pct": round(float(r["ret_1d"] * 100), 2),
                "ret_7d_pct": round(float(r["ret_7d"] * 100), 2),
                "rain_7d_mm": round(float(r["rain_7"]), 2),
                "top_shap_drivers": top_driver_str,
            })

    metrics_df = pd.DataFrame(metrics_rows)
    shocks_df = pd.DataFrame(shock_rows)
    metrics_df.to_csv(PBI_DATA_DIR / "FactForecastMetrics.csv", index=False)
    shocks_df.to_csv(PBI_DATA_DIR / "FactPriceShocks.csv", index=False)

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "horizon_days": HORIZON,
        "dataset": "hf_ap_ts_5yr_2021_2026.parquet + Open-Meteo 5yr weather",
        "metrics": metrics_rows,
        "shap_summary": shap_summary,
        "shocks_exported": int(len(shocks_df)),
    }
    OUT_JSON.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


if __name__ == "__main__":
    res = run_benchmark()
    print(json.dumps({"metrics_count": len(res["metrics"]), "shocks_exported": res["shocks_exported"], "shap_series": len(res["shap_summary"])}, indent=2))
