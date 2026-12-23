"""Phase 4: Multi-horizon Baseline Models (Persistence, Seasonal Naive, LightGBM, XGBoost).

Evaluates horizons 7, 15, and 30 days on the untouched chronological test split
(2025-10-01 to 2026-04-20) and logs runs to MLflow (sqlite:///ai/experiments/mlflow.db).
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

import lightgbm as lgb
import mlflow
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, root_mean_squared_error
from xgboost import XGBRegressor

ROOT = Path(__file__).resolve().parents[3]
DATA_PATH = ROOT / "ai" / "data" / "processed" / "research_state_crop_daily.parquet"
OUT_DIR = ROOT / "ai" / "models" / "baselines"
MLFLOW_DB = (ROOT / "ai" / "experiments" / "mlflow.db").as_posix()

HORIZONS = [7, 15, 30]
FEATURE_COLS = [
    "modal_price_ffill", "min_price", "max_price", "price_spread",
    "price_lag_1", "price_lag_3", "price_lag_7", "price_lag_14", "price_lag_28",
    "rolling_mean_7", "rolling_mean_14", "rolling_mean_30",
    "rolling_std_7", "rolling_std_14", "pct_change_1d", "pct_change_7d",
    "temp_max", "temp_min", "rain_mm", "rain_lag_1", "rain_lag_7",
    "rain_rolling_7", "temp_max_rolling_7", "rain_anomaly_z",
    "day", "week", "month", "day_of_week",
]


def smape(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    denom = np.abs(y_true) + np.abs(y_pred)
    mask = denom > 0
    return float(np.mean(200.0 * np.abs(y_true[mask] - y_pred[mask]) / denom[mask])) if mask.any() else 0.0


def mase(y_true: np.ndarray, y_pred: np.ndarray, train_series: np.ndarray) -> float:
    diffs = np.abs(np.diff(train_series))
    scale = float(np.mean(diffs)) if len(diffs) > 0 else 1.0
    if scale <= 0:
        scale = 1.0
    return float(np.mean(np.abs(y_true - y_pred)) / scale)


def score_row(state: str, crop: str, h: int, model_name: str, y_tr: np.ndarray, y_te: np.ndarray, pred: np.ndarray) -> dict:
    return {
        "state": state,
        "crop": crop,
        "horizon": h,
        "model": model_name,
        "test_rows": int(len(y_te)),
        "mae": round(float(mean_absolute_error(y_te, pred)), 2),
        "rmse": round(float(root_mean_squared_error(y_te, pred)), 2),
        "mase": round(mase(y_te, pred, y_tr), 3),
        "smape": round(smape(y_te, pred), 2),
    }


def run_baselines() -> dict:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    df = pd.read_parquet(DATA_PATH)
    mlflow.set_tracking_uri(f"sqlite:///{MLFLOW_DB}")
    mlflow.set_experiment("agrimarket_phase4_baselines")

    results = []
    with mlflow.start_run(run_name="phase4_baselines_7_15_30") as run:
        mlflow.log_param("horizons", HORIZONS)
        mlflow.log_param("dataset", "research_state_crop_daily.parquet")

        for (state, crop), grp in df.groupby(["state", "crop"]):
            grp = grp.sort_values("date").copy()
            for h in HORIZONS:
                tcol = f"target_h{h}"
                sub = grp.dropna(subset=FEATURE_COLS + [tcol]).copy()
                tr = sub[sub["split"].isin(["train", "val"])]
                te = sub[sub["split"] == "test"]
                if len(tr) < 100 or len(te) < 20:
                    continue

                X_tr, y_tr = tr[FEATURE_COLS], tr[tcol].values
                X_te, y_te = te[FEATURE_COLS], te[tcol].values

                # 1. Persistence (last observed/ffilled price on origin day)
                p_pred = te["modal_price_ffill"].values
                results.append(score_row(state, crop, h, "Persistence", y_tr, y_te, p_pred))

                # 2. Seasonal Naive (lag_7 for h=7, lag_14 for h=15, lag_28 for h=30)
                s_col = "price_lag_7" if h == 7 else ("price_lag_14" if h == 15 else "price_lag_28")
                s_pred = te[s_col].values
                results.append(score_row(state, crop, h, "SeasonalNaive", y_tr, y_te, s_pred))

                # 3. LightGBM
                lgbm = lgb.LGBMRegressor(
                    n_estimators=250, learning_rate=0.05, max_depth=6,
                    subsample=0.8, random_state=42, verbose=-1
                )
                lgbm.fit(X_tr, y_tr)
                results.append(score_row(state, crop, h, "LightGBM", y_tr, y_te, lgbm.predict(X_te)))

                # 4. XGBoost
                xgb = XGBRegressor(
                    n_estimators=250, learning_rate=0.05, max_depth=5,
                    subsample=0.8, random_state=42, n_jobs=4
                )
                xgb.fit(X_tr, y_tr)
                results.append(score_row(state, crop, h, "XGBoost", y_tr, y_te, xgb.predict(X_te)))

        res_df = pd.DataFrame(results)
        avg_by_model = res_df.groupby(["horizon", "model"])["mae"].mean().to_dict()
        for (h, m), val in avg_by_model.items():
            mlflow.log_metric(f"mean_mae_h{h}_{m}", round(float(val), 2))
        run_id = run.info.run_id

    res_df.to_csv(OUT_DIR / "phase4_baseline_results.csv", index=False)
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "mlflow_run_id": run_id,
        "total_evaluations": len(results),
        "summary_mean_mae": {
            f"h{h}_{m}": round(float(v), 2)
            for (h, m), v in res_df.groupby(["horizon", "model"])["mae"].mean().items()
        },
        "results": results,
    }
    (OUT_DIR / "phase4_baseline_results.json").write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


if __name__ == "__main__":
    out = run_baselines()
    print(json.dumps({
        "mlflow_run_id": out["mlflow_run_id"],
        "total_evaluations": out["total_evaluations"],
        "summary_mean_mae": out["summary_mean_mae"],
    }, indent=2))
