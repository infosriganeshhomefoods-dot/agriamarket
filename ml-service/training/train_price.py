"""Train and walk-forward evaluate 7-day price forecasting models."""

import json
import warnings
from pathlib import Path

import joblib
import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error
from statsmodels.tsa.arima.model import ARIMA
from xgboost import XGBRegressor

from app.features import FEATURE_COLS, make_features


def _slug(name: str) -> str:
    return "".join(c.lower() if c.isalnum() else "_" for c in name.strip()).strip("_")


def model_path(models_dir: Path, crop: str, market: str, horizon: int) -> Path:
    return models_dir / f"price_{_slug(crop)}_{_slug(market)}_h{horizon}.joblib"


def _arima_mae(y_train: pd.Series, y_test: pd.Series, horizon: int) -> float | None:
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            fit = ARIMA(y_train.values, order=(1, 1, 0)).fit()
            preds = fit.forecast(steps=len(y_test))
            return float(mean_absolute_error(y_test.values, preds))
    except (ValueError, np.linalg.LinAlgError, RuntimeError):
        return None


def _walk_forward_splits(n: int, n_splits: int = 3) -> list[tuple[int, int]]:
    min_train = max(30, int(n * 0.6))
    rem = n - min_train
    if rem < n_splits:
        return [(int(n * 0.8), n)]
    step = max(1, rem // n_splits)
    splits = []
    for i in range(n_splits):
        cut = min_train + i * step
        end = min(n, cut + step) if i < n_splits - 1 else n
        if end > cut:
            splits.append((cut, end))
    return splits


def train_crop_market(
    raw_df: pd.DataFrame,
    crop: str,
    market: str,
    models_dir: Path,
    alert_diff_pct: float = 10.0,
) -> dict:
    models_dir.mkdir(parents=True, exist_ok=True)
    featured = make_features(raw_df)

    metrics_file = models_dir / "price_metrics.json"
    all_metrics = json.loads(metrics_file.read_text(encoding="utf-8")) if metrics_file.exists() else {}
    pair_key = f"{crop}::{market}"

    horizon_results = []
    trained_bundles = {}
    alert_hits = 0
    alert_total = 0

    for h in range(1, 8):
        d = featured.copy()
        d["target"] = d["price"].shift(-h)
        d = d.dropna(subset=["target", "price", "lag_28"])
        if len(d) < 35:
            raise ValueError(f"Insufficient history for {crop}/{market} h={h}: {len(d)} rows")

        x = d[FEATURE_COLS]
        y = d["target"]

        splits = _walk_forward_splits(len(d))
        naive_maes, xgb_maes, xgb_rmses, rf_maes, arima_maes, coverages = [], [], [], [], [], []

        for cut, end in splits:
            if cut <= h:
                continue
            x_tr, x_te = x.iloc[: cut - h], x.iloc[cut:end]
            y_tr, y_te = y.iloc[: cut - h], y.iloc[cut:end]
            if len(x_tr) < 15 or len(x_te) < 1:
                continue

            naive_maes.append(float(mean_absolute_error(y_te, x_te["price"])))

            rf = RandomForestRegressor(n_estimators=100, max_depth=6, random_state=42)
            rf.fit(x_tr, y_tr)
            rf_maes.append(float(mean_absolute_error(y_te, rf.predict(x_te))))

            a_mae = _arima_mae(y_tr, y_te, h)
            if a_mae is not None:
                arima_maes.append(a_mae)

            point = XGBRegressor(
                n_estimators=200, learning_rate=0.05, max_depth=4, subsample=0.8, random_state=42
            )
            point.fit(x_tr, y_tr)
            pred = point.predict(x_te)
            xgb_maes.append(float(mean_absolute_error(y_te, pred)))
            xgb_rmses.append(float(root_mean_squared_error(y_te, pred)))

            q = {
                a: lgb.LGBMRegressor(
                    objective="quantile",
                    alpha=a,
                    n_estimators=150,
                    learning_rate=0.05,
                    random_state=42,
                    verbose=-1,
                ).fit(x_tr, y_tr)
                for a in (0.1, 0.5, 0.9)
            }
            lo, hi = q[0.1].predict(x_te), q[0.9].predict(x_te)
            coverages.append(float(np.mean((y_te.values >= lo) & (y_te.values <= hi))))

            for cur, p_val, a_val in zip(x_te["price"].values, pred, y_te.values):
                if cur > 0 and abs(p_val - cur) / cur * 100.0 >= alert_diff_pct:
                    alert_total += 1
                    if (p_val - cur) * (a_val - cur) > 0:
                        alert_hits += 1

        # Fit final models on all available rows for production inference
        final_point = XGBRegressor(
            n_estimators=200, learning_rate=0.05, max_depth=4, subsample=0.8, random_state=42
        ).fit(x, y)
        final_q = {
            a: lgb.LGBMRegressor(
                objective="quantile",
                alpha=a,
                n_estimators=150,
                learning_rate=0.05,
                random_state=42,
                verbose=-1,
            ).fit(x, y)
            for a in (0.1, 0.5, 0.9)
        }

        trained_bundles[h] = {
            "point": final_point,
            "q": final_q,
            "cols": FEATURE_COLS,
            "version": "1.0.0",
        }
        horizon_results.append(
            {
                "horizon": h,
                "naive_mae": round(float(np.mean(naive_maes)), 2) if naive_maes else None,
                "arima_mae": round(float(np.mean(arima_maes)), 2) if arima_maes else None,
                "rf_mae": round(float(np.mean(rf_maes)), 2) if rf_maes else None,
                "xgb_mae": round(float(np.mean(xgb_maes)), 2) if xgb_maes else None,
                "xgb_rmse": round(float(np.mean(xgb_rmses)), 2) if xgb_rmses else None,
                "coverage": round(float(np.mean(coverages)), 3) if coverages else None,
            }
        )

    avg_mae = float(np.mean([r["xgb_mae"] for r in horizon_results if r["xgb_mae"] is not None]))
    avg_rmse = float(np.mean([r["xgb_rmse"] for r in horizon_results if r["xgb_rmse"] is not None]))
    avg_cov = float(np.mean([r["coverage"] for r in horizon_results if r["coverage"] is not None]))
    prev = all_metrics.get(pair_key)

    if prev and prev.get("avg_xgb_mae") is not None and avg_mae > prev["avg_xgb_mae"]:
        return {
            "crop": crop,
            "market": market,
            "kept_existing": True,
            "new_mae": round(avg_mae, 2),
            "existing_mae": prev["avg_xgb_mae"],
        }

    for h, bundle in trained_bundles.items():
        joblib.dump(bundle, model_path(models_dir, crop, market, h))

    record = {
        "crop": crop,
        "market": market,
        "avg_xgb_mae": round(avg_mae, 2),
        "avg_xgb_rmse": round(avg_rmse, 2),
        "avg_coverage": round(avg_cov, 3),
        "alert_diff_pct": alert_diff_pct,
        "alert_accuracy": round(alert_hits / alert_total, 3) if alert_total > 0 else None,
        "horizons": horizon_results,
    }
    all_metrics[pair_key] = record
    metrics_file.write_text(json.dumps(all_metrics, indent=2), encoding="utf-8")
    return {"kept_existing": False, **record}
