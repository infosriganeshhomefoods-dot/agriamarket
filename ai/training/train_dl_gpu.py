"""Phases 5-7: Sequential Laptop-Optimized GPU Training on RTX 3050 (4 GB VRAM).

Trains N-HiTS, PatchTST, TFT, and DeepAR one model at a time with FP16 mixed
precision, small batch sizes (2-4), context_length=64, MQLoss(level=[80]),
explicit torch.cuda.empty_cache(), MLflow tracking, and MongoDB Atlas publish.
"""

from __future__ import annotations

import gc
import json
import os
from datetime import datetime, timezone
from pathlib import Path

import mlflow
import numpy as np
import pandas as pd
import torch
from neuralforecast import NeuralForecast
from neuralforecast.losses.pytorch import DistributionLoss, MQLoss
from neuralforecast.models import DeepAR, NHITS, PatchTST, TFT
from pymongo import MongoClient
from sklearn.metrics import mean_absolute_error, root_mean_squared_error

ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = ROOT / "ai" / "data" / "processed" / "research_state_crop_daily.parquet"
CKPT_DIR = ROOT / "ai" / "checkpoints"
OUT_DIR = ROOT / "ai" / "models"
MLFLOW_DB = (ROOT / "ai" / "experiments" / "mlflow.db").as_posix()

H = 30
INPUT_SIZE = 64
TEST_START = pd.Timestamp("2025-10-01")


def load_mongo_uri() -> str:
    env_path = ROOT / "backend" / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            if line.strip().startswith("MONGODB_URI="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return os.environ["MONGODB_URI"]


def smape(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    denom = np.abs(y_true) + np.abs(y_pred)
    mask = denom > 0
    return float(np.mean(200.0 * np.abs(y_true[mask] - y_pred[mask]) / denom[mask])) if mask.any() else 0.0


def build_model(name: str):
    common = dict(
        h=H,
        input_size=INPUT_SIZE,
        max_steps=300,
        scaler_type="robust",
        random_seed=42,
        accelerator="gpu",
        devices=1,
        precision="16-mixed",
        enable_checkpointing=False,
        logger=False,
    )
    if name == "NHITS":
        return NHITS(**common, loss=MQLoss(level=[80]), batch_size=4)
    if name == "PatchTST":
        return PatchTST(**common, loss=MQLoss(level=[80]), patch_len=8, hidden_size=32, n_heads=4, batch_size=2)
    if name == "TFT":
        return TFT(**common, loss=MQLoss(level=[80]), hidden_size=16, batch_size=2)
    if name == "DeepAR":
        return DeepAR(**common, loss=DistributionLoss(distribution="Normal", level=[80]), lstm_hidden_size=32, batch_size=2)
    raise ValueError(f"Unknown model {name}")


def run_sequential_gpu_training() -> dict:
    assert torch.cuda.is_available(), "CUDA GPU is required for Phase 5-7 training"
    CKPT_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    raw = pd.read_parquet(DATA_PATH)
    raw["unique_id"] = raw["state"] + "|" + raw["crop"]
    raw["ds"] = pd.to_datetime(raw["date"])
    raw["y"] = raw["modal_price_ffill"].ffill().bfill()
    df = raw[["unique_id", "ds", "y", "is_observed"]].sort_values(["unique_id", "ds"]).reset_index(drop=True)

    train_df = df[df["ds"] < TEST_START][["unique_id", "ds", "y"]].copy()
    test_obs = df[(df["ds"] >= TEST_START) & (df["is_observed"] == 1)].copy()
    n_test_windows = max(1, int((df["ds"].max() - TEST_START).days // H))

    mlflow.set_tracking_uri(f"sqlite:///{MLFLOW_DB}")
    mlflow.set_experiment("agrimarket_phase5_dl_gpu")

    model_names = ["NHITS", "PatchTST", "TFT", "DeepAR"]
    all_metrics = []
    latest_preds = {}

    for mname in model_names:
        print(f"=== Training {mname} sequentially on {torch.cuda.get_device_name(0)} ===")
        with mlflow.start_run(run_name=f"phase5_{mname}_gpu") as run:
            mlflow.log_params({
                "model": mname, "horizon": H, "input_size": INPUT_SIZE,
                "precision": "16-mixed", "gpu": torch.cuda.get_device_name(0),
            })
            nf = NeuralForecast(models=[build_model(mname)], freq="D")
            cv = nf.cross_validation(
                df=df[["unique_id", "ds", "y"]],
                n_windows=n_test_windows,
                step_size=H,
            ).reset_index()
            cv = cv.merge(test_obs[["unique_id", "ds"]], on=["unique_id", "ds"], how="inner")

            lo_col = f"{mname}-lo-80"
            mid_col = f"{mname}-median" if f"{mname}-median" in cv.columns else mname
            hi_col = f"{mname}-hi-80"

            for uid, g in cv.groupby("unique_id"):
                state, crop = uid.split("|")
                y_true = g["y"].values
                y_mid = g[mid_col].values
                cov = float(np.mean((y_true >= g[lo_col].values) & (y_true <= g[hi_col].values))) * 100.0 if lo_col in g and hi_col in g else None
                row = {
                    "state": state,
                    "crop": crop,
                    "model": mname,
                    "horizon": H,
                    "test_rows": int(len(g)),
                    "mae": round(float(mean_absolute_error(y_true, y_mid)), 2),
                    "rmse": round(float(root_mean_squared_error(y_true, y_mid)), 2),
                    "smape": round(smape(y_true, y_mid), 2),
                    "coverage_80": round(cov, 2) if cov is not None else None,
                    "mlflow_run_id": run.info.run_id,
                }
                all_metrics.append(row)

            mean_mae = float(np.mean([r["mae"] for r in all_metrics if r["model"] == mname]))
            mlflow.log_metric("mean_mae_h30", round(mean_mae, 2))

            # Fit on full series & save local checkpoint + next-30-day predictions
            nf.fit(df=df[["unique_id", "ds", "y"]])
            nf.save(path=str(CKPT_DIR / f"phase5_{mname}"), overwrite=True)
            pred = nf.predict().reset_index()
            latest_preds[mname] = pred

            del nf
            gc.collect()
            torch.cuda.empty_cache()

    res_df = pd.DataFrame(all_metrics)
    res_df.to_csv(OUT_DIR / "phase5_dl_results.csv", index=False)
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "gpu": torch.cuda.get_device_name(0),
        "horizon": H,
        "summary_mean_mae": {
            m: round(float(g["mae"].mean()), 2) for m, g in res_df.groupby("model")
        },
        "results": all_metrics,
    }
    (OUT_DIR / "phase5_dl_results.json").write_text(json.dumps(payload, indent=2), encoding="utf-8")

    # Publish best DL forecast per (state, crop) to MongoDB Atlas dl_forecasts
    client = MongoClient(load_mongo_uri(), serverSelectionTimeoutMS=15000)
    db = client.get_default_database()
    for (state, crop), grp in res_df.groupby(["state", "crop"]):
        best_row = grp.sort_values("mae").iloc[0]
        best_m = str(best_row["model"])
        uid = f"{state}|{crop}"
        p_df = latest_preds[best_m]
        p_uid = p_df[p_df["unique_id"] == uid]
        lo_col = f"{best_m}-lo-80"
        mid_col = f"{best_m}-median" if f"{best_m}-median" in p_uid.columns else best_m
        hi_col = f"{best_m}-hi-80"
        days = [
            {
                "date": r["ds"].strftime("%Y-%m-%d"),
                "low": round(float(r[lo_col]), 2) if lo_col in p_uid.columns else round(float(r[mid_col]), 2),
                "mid": round(float(r[mid_col]), 2),
                "high": round(float(r[hi_col]), 2) if hi_col in p_uid.columns else round(float(r[mid_col]), 2),
            }
            for _, r in p_uid.iterrows()
        ]
        mae_map = {str(r["model"]): float(r["mae"]) for _, r in grp.iterrows()}
        db.dl_forecasts.replace_one(
            {"state": state, "crop": crop},
            {
                "state": state,
                "crop": crop,
                "model": best_m,
                "mae": mae_map,
                "coverage": float(best_row["coverage_80"]) / 100.0 if pd.notna(best_row["coverage_80"]) else None,
                "days": days,
                "note": f"Trained on {torch.cuda.get_device_name(0)} (FP16)",
                "trainedAt": datetime.now(timezone.utc),
            },
            upsert=True,
        )
    client.close()
    return payload


if __name__ == "__main__":
    out = run_sequential_gpu_training()
    print(json.dumps({
        "gpu": out["gpu"],
        "summary_mean_mae": out["summary_mean_mae"],
        "total_rows": len(out["results"]),
    }, indent=2))
