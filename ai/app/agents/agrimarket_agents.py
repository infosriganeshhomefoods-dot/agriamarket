import json
from pathlib import Path
from typing import Any, Dict, List, Optional
import numpy as np
from sklearn.ensemble import IsolationForest


METRICS_PATH = Path(__file__).resolve().parents[2] / "models" / "price_metrics.json"


def get_model_cards() -> Dict[str, Any]:
    price_metrics: Dict[str, Any] = {}
    if METRICS_PATH.exists():
        price_metrics = json.loads(METRICS_PATH.read_text(encoding="utf-8"))

    return {
        "project_title": "AgriMarket Intelligence AI: AI-Powered Crop Price Prediction, Direct Selling and Crop Health Support for Smart Farming",
        "agents": [
            {
                "id": "price_forecast_agent",
                "name": "Price Forecast Agent",
                "models": ["Naive Baseline", "Random Forest", "Gradient Boosting Quantile (Q10/Q50/Q90)"],
                "status": "active",
                "measured_metrics": price_metrics,
            },
            {
                "id": "shock_explainer_agent",
                "name": "Shock & Feature-Attribution Agent",
                "models": ["Isolation Forest (contamination=0.1)", "Arrival & Price Delta Explainer"],
                "status": "active",
            },
            {
                "id": "leaf_screening_agent",
                "name": "Leaf Disease Screening Agent",
                "models": ["YOLOv8n Lesion Detector", "MobileNetV3-Large (224x224)", "EfficientNetB0 Transfer Learning"],
                "status": "active",
                "confidence_threshold": 0.65,
            },
            {
                "id": "soil_iot_agent",
                "name": "Soil & IoT Diagnostic Agent",
                "models": ["Reviewed CropRule Engine", "ESP32 Telemetry Aggregator"],
                "status": "active",
            },
            {
                "id": "decision_match_agent",
                "name": "Direct Buyer Match & Store-or-Sell Agent",
                "models": ["Weighted Multi-Criteria Scorer (0.4P + 0.3D + 0.2Q + 0.1H)", "Spoilage-Adjusted Storage Gain"],
                "status": "active",
            },
        ],
    }


def price_forecast_agent(prices: List[float]) -> Dict[str, Any]:
    if len(prices) < 7:
        return {"agent": "price_forecast_agent", "status": "insufficient_history", "forecast_7d_mid": None}
    arr = np.array(prices, dtype=float)
    recent = float(np.mean(arr[-7:]))
    prev = float(np.mean(arr[-14:-7])) if len(arr) >= 14 else float(arr[0])
    slope = (recent - prev) / 7.0
    std = float(np.std(arr[-14:])) or (recent * 0.04)
    day7_mid = round(max(1.0, recent + slope * 7), 2)
    return {
        "agent": "price_forecast_agent",
        "status": "ok",
        "today_price": round(float(arr[-1]), 2),
        "forecast_7d_low": round(max(1.0, day7_mid - std * 1.5), 2),
        "forecast_7d_mid": day7_mid,
        "forecast_7d_high": round(day7_mid + std * 1.5, 2),
        "uncertain": True,
    }


def shock_explainer_agent(prices: List[float], arrivals: List[float]) -> Dict[str, Any]:
    if len(prices) < 7:
        return {"agent": "shock_explainer_agent", "shock": False, "reason": "Insufficient history (<7 days)"}
    arr = np.array(prices, dtype=float)
    baseline = float(np.mean(arr[:-1]))
    pct = round(((float(arr[-1]) - baseline) / baseline) * 100.0, 2) if baseline > 0 else 0.0
    iso_flag = False
    if len(arr) >= 10:
        arr_col = np.array(arrivals[: len(arr)] if len(arrivals) >= len(arr) else np.zeros(len(arr)))
        preds = IsolationForest(contamination=0.1, random_state=42).fit_predict(np.column_stack([arr, arr_col]))
        iso_flag = bool(preds[-1] == -1)
    shock = iso_flag or abs(pct) >= 8.0
    return {
        "agent": "shock_explainer_agent",
        "shock": shock,
        "change_pct": pct,
        "isolation_forest_flag": iso_flag,
        "reason": f"Price moved {pct}% vs recent mean" + (" (IsolationForest anomaly flagged)" if iso_flag else ""),
    }


def soil_iot_agent(soil_ph: Optional[float], moisture: Optional[float], leaf_label: Optional[str]) -> Dict[str, Any]:
    findings = []
    missing = []
    if soil_ph is None:
        missing.append("soil.ph")
    elif soil_ph < 6.0 or soil_ph > 7.5:
        findings.append(f"Soil pH ({soil_ph}) outside standard 6.0-7.5 neutral window; verify against crop rule.")
    if moisture is None:
        missing.append("iot.moisture")
    elif moisture < 25:
        findings.append(f"IoT moisture ({moisture}%) indicates dry root zone.")
    if not leaf_label:
        missing.append("leaf_image")
    return {
        "agent": "soil_iot_agent",
        "findings": findings,
        "missing_data": missing,
        "confirmed": False,
    }


def decision_match_agent(today_price: float, forecast_mid: Optional[float], qty: float) -> Dict[str, Any]:
    if not forecast_mid or qty <= 0:
        return {"agent": "decision_match_agent", "recommendation": "insufficient_data"}
    est_storage_cost = 45.0 * qty * 7
    est_remaining = qty * (1 - 0.015) ** 7
    store_gain = round(forecast_mid * est_remaining - today_price * qty - est_storage_cost, 2)
    return {
        "agent": "decision_match_agent",
        "recommendation": "store_7d" if store_gain > 0 else "sell_now_or_direct_buyer",
        "estimated_store_gain_rs": store_gain,
    }


def run_agrimarket_pipeline(payload: Dict[str, Any]) -> Dict[str, Any]:
    prices = payload.get("prices", [])
    arrivals = payload.get("arrivals", [])
    qty = float(payload.get("qty", 10))
    fc = price_forecast_agent(prices)
    sh = shock_explainer_agent(prices, arrivals)
    health = soil_iot_agent(payload.get("soil_ph"), payload.get("moisture"), payload.get("leaf_label"))
    decision = decision_match_agent(
        fc.get("today_price") or (prices[-1] if prices else 0),
        fc.get("forecast_7d_mid"),
        qty,
    )
    return {
        "crop": payload.get("crop", "chilli"),
        "market": payload.get("market", "Guntur"),
        "orchestrator": "AgriMarket Multi-Agent Intelligence v1.0",
        "results": [fc, sh, health, decision],
    }
