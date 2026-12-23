"""Phase 11: FastAPI Model Registry, Evaluation, Explainability & Status endpoints."""

from __future__ import annotations

import json
from pathlib import Path
from fastapi import APIRouter

router = APIRouter(tags=["models"])
ROOT = Path(__file__).resolve().parents[3]


def _read_json(rel: str) -> dict:
    p = ROOT / rel
    if not p.exists():
        return {}
    return json.loads(p.read_text(encoding="utf-8"))


@router.get("/models")
def list_models():
    p4 = _read_json("ai/models/baselines/phase4_baseline_results.json")
    p5 = _read_json("ai/models/phase5_dl_results.json")
    p6 = _read_json("ai/models/hybrid/phase6_graph_hybrid_results.json")
    return {
        "baselines": p4.get("summary_mean_mae", {}),
        "deep_learning_gpu": p5.get("summary_mean_mae", {}),
        "graph_hybrid_gpu": p6.get("summary_mean_mae", {}),
    }


@router.get("/model/evaluations")
def get_evaluations(state: str | None = None, crop: str | None = None):
    rows = []
    for rel in (
        "ai/models/baselines/phase4_baseline_results.json",
        "ai/models/phase5_dl_results.json",
        "ai/models/hybrid/phase6_graph_hybrid_results.json",
    ):
        for r in _read_json(rel).get("results", []):
            if state and r.get("state") != state:
                continue
            if crop and r.get("crop") != crop:
                continue
            rows.append(r)
    return {"count": len(rows), "items": rows}


@router.get("/model/explainability")
def get_explainability(state: str | None = None, crop: str | None = None):
    items = _read_json("ai/models/benchmark_5yr_results.json").get("shap_summary", [])
    if state:
        items = [i for i in items if i.get("state") == state]
    if crop:
        items = [i for i in items if i.get("crop") == crop]
    return {"count": len(items), "items": items}


@router.get("/model/status")
def get_model_status():
    p5 = _read_json("ai/models/phase5_dl_results.json")
    p6 = _read_json("ai/models/hybrid/phase6_graph_hybrid_results.json")
    return {
        "status": "ready",
        "gpu": p5.get("gpu") or p6.get("gpu") or "CPU",
        "dl_trained_at": p5.get("generated_at"),
        "graph_trained_at": p6.get("generated_at"),
    }


@router.get("/forecast/history")
def get_forecast_history():
    p5 = _read_json("ai/models/phase5_dl_results.json")
    return {"horizon": p5.get("horizon", 30), "items": p5.get("results", [])}
