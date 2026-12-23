"""Phases 8-12: Publish verified ML/DL/Graph evaluations, registry, and data quality
to MongoDB Atlas and refresh Power BI FactForecast.csv & DimModel.csv.
"""

from __future__ import annotations

import hashlib
import json
import os
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd
from pymongo import MongoClient

ROOT = Path(__file__).resolve().parents[2]
PBI_DIR = ROOT / "powerbi" / "data"
CKPT_DIR = ROOT / "ai" / "checkpoints"


def load_mongo_uri() -> str:
    env_path = ROOT / "backend" / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            if line.strip().startswith("MONGODB_URI="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return os.environ["MONGODB_URI"]


def file_sha256(path: Path) -> str | None:
    if not path.exists() or not path.is_file():
        return None
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def publish() -> dict:
    now = datetime.now(timezone.utc)
    p4 = json.loads((ROOT / "ai" / "models" / "baselines" / "phase4_baseline_results.json").read_text(encoding="utf-8"))
    p5 = json.loads((ROOT / "ai" / "models" / "phase5_dl_results.json").read_text(encoding="utf-8"))
    p6 = json.loads((ROOT / "ai" / "models" / "hybrid" / "phase6_graph_hybrid_results.json").read_text(encoding="utf-8"))
    bench = json.loads((ROOT / "ai" / "models" / "benchmark_5yr_results.json").read_text(encoding="utf-8"))

    # Combine all evaluations
    eval_docs = []
    for r in p4["results"]:
        eval_docs.append({**r, "phase": "phase4_baselines", "datasetVersion": "2021-12-01..2026-04-20", "cutoff": "2025-09-30", "recordedAt": now})
    for r in p5["results"]:
        eval_docs.append({**r, "phase": "phase5_dl_gpu", "datasetVersion": "2021-12-01..2026-04-20", "cutoff": "2025-09-30", "recordedAt": now})
    for r in p6["results"]:
        eval_docs.append({**r, "phase": "phase6_graph_hybrid", "datasetVersion": "2021-12-01..2026-04-20", "cutoff": "2025-09-30", "recordedAt": now})

    # Model registry entries
    registry_docs = [
        {"modelName": "Persistence", "version": "1.0", "family": "Baseline", "checkpointPath": None, "sha256": None, "meanMaeH30": p4["summary_mean_mae"]["h30_Persistence"], "updatedAt": now},
        {"modelName": "SeasonalNaive", "version": "1.0", "family": "Baseline", "checkpointPath": None, "sha256": None, "meanMaeH30": p4["summary_mean_mae"]["h30_SeasonalNaive"], "updatedAt": now},
        {"modelName": "LightGBM", "version": "1.0", "family": "GradientBoosting", "checkpointPath": None, "sha256": None, "meanMaeH30": p4["summary_mean_mae"]["h30_LightGBM"], "updatedAt": now},
        {"modelName": "XGBoost", "version": "1.0", "family": "GradientBoosting", "checkpointPath": None, "sha256": None, "meanMaeH30": p4["summary_mean_mae"]["h30_XGBoost"], "updatedAt": now},
        {"modelName": "NHITS", "version": "2.0-gpu", "family": "DeepLearning", "checkpointPath": "ai/checkpoints/phase5_NHITS", "sha256": None, "meanMaeH30": p5["summary_mean_mae"]["NHITS"], "updatedAt": now},
        {"modelName": "PatchTST", "version": "2.0-gpu", "family": "DeepLearning", "checkpointPath": "ai/checkpoints/phase5_PatchTST", "sha256": None, "meanMaeH30": p5["summary_mean_mae"]["PatchTST"], "updatedAt": now},
        {"modelName": "TFT", "version": "2.0-gpu", "family": "DeepLearning", "checkpointPath": "ai/checkpoints/phase5_TFT", "sha256": None, "meanMaeH30": p5["summary_mean_mae"]["TFT"], "updatedAt": now},
        {"modelName": "DeepAR", "version": "2.0-gpu", "family": "DeepLearning", "checkpointPath": "ai/checkpoints/phase5_DeepAR", "sha256": None, "meanMaeH30": p5["summary_mean_mae"]["DeepAR"], "updatedAt": now},
        {"modelName": "GraphWaveNet_Geo", "version": "2.0-gpu", "family": "GNN", "checkpointPath": None, "sha256": None, "meanMaeH30": p6["summary_mean_mae"]["GraphWaveNet_Geo"], "updatedAt": now},
        {"modelName": "GraphWaveNet_Corr", "version": "2.0-gpu", "family": "GNN", "checkpointPath": None, "sha256": None, "meanMaeH30": p6["summary_mean_mae"]["GraphWaveNet_Corr"], "updatedAt": now},
        {"modelName": "GraphWaveNet_Combined", "version": "2.0-gpu", "family": "GNN", "checkpointPath": None, "sha256": None, "meanMaeH30": p6["summary_mean_mae"]["GraphWaveNet_Combined"], "updatedAt": now},
        {"modelName": "Hybrid_TFT_GraphWaveNet", "version": "2.0-gpu", "family": "HybridGNN", "checkpointPath": "ai/checkpoints/phase6_hybrid_tft_gwn.pt", "sha256": file_sha256(CKPT_DIR / "phase6_hybrid_tft_gwn.pt"), "meanMaeH30": p6["summary_mean_mae"]["Hybrid_TFT_GraphWaveNet"], "updatedAt": now},
    ]

    # Publish to MongoDB Atlas
    client = MongoClient(load_mongo_uri(), serverSelectionTimeoutMS=15000)
    db = client.get_default_database()

    db.model_evaluations.delete_many({})
    db.model_evaluations.insert_many(eval_docs)

    db.model_registry.delete_many({})
    db.model_registry.insert_many(registry_docs)

    db.experiment_metadata.replace_one(
        {"experimentGroup": "agrimarket_dl_research_2026"},
        {
            "experimentGroup": "agrimarket_dl_research_2026",
            "hardware": "NVIDIA GeForce RTX 3050 Laptop GPU (4096 MiB)",
            "datasetVersion": "research_state_crop_daily.parquet (2021-12-01..2026-04-20)",
            "testCutoff": "2025-09-30",
            "shapSummary": bench["shap_summary"],
            "mlflowDb": "sqlite:///ai/experiments/mlflow.db",
            "updatedAt": now,
        },
        upsert=True,
    )

    dq_rows = pd.read_csv(PBI_DIR / "FactDataQuality.csv").to_dict("records")
    db.data_quality.delete_many({})
    db.data_quality.insert_many(dq_rows)
    client.close()

    # Refresh Power BI DimModel.csv and FactForecast.csv
    dim_state = pd.read_csv(PBI_DIR / "DimState.csv")
    dim_crop = pd.read_csv(PBI_DIR / "DimCrop.csv")
    s_map = dict(zip(dim_state["StateName"], dim_state["StateKey"]))
    c_map = dict(zip(dim_crop["NormalizedCrop"], dim_crop["CropKey"]))

    dim_model = pd.DataFrame([
        {"ModelKey": i, "ModelName": d["modelName"], "Family": d["family"], "SupportsInterval": d["modelName"] in {"NHITS", "PatchTST", "TFT", "DeepAR", "GraphWaveNet_Geo", "GraphWaveNet_Corr", "GraphWaveNet_Combined", "Hybrid_TFT_GraphWaveNet"}}
        for i, d in enumerate(registry_docs, start=1)
    ])
    dim_model.to_csv(PBI_DIR / "DimModel.csv", index=False)
    m_map = dict(zip(dim_model["ModelName"], dim_model["ModelKey"]))

    pbi_fc = []
    for d in eval_docs:
        pbi_fc.append({
            "StateKey": s_map.get(d["state"], 0),
            "CropKey": c_map.get(d["crop"], 0),
            "ModelKey": m_map.get(d["model"], 0),
            "state": d["state"],
            "crop": d["crop"],
            "model": d["model"],
            "phase": d["phase"],
            "horizon_days": d["horizon"],
            "mae": d["mae"],
            "rmse": d["rmse"],
            "smape": d.get("smape"),
            "coverage_80": d.get("coverage_80"),
            "trained_at": now.isoformat(),
        })
    pd.DataFrame(pbi_fc).to_csv(PBI_DIR / "FactForecast.csv", index=False)

    return {
        "model_evaluations": len(eval_docs),
        "model_registry": len(registry_docs),
        "data_quality": len(dq_rows),
        "pbi_fact_forecast": len(pbi_fc),
    }


if __name__ == "__main__":
    print(json.dumps(publish(), indent=2))
