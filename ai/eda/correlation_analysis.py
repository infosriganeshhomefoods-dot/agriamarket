from typing import Any, Dict
import pandas as pd


def analyze_correlations(df: pd.DataFrame) -> Dict[str, Any]:
    if df.empty or "classification" not in df.columns:
        return {"status": "data_not_available", "reason": "No official price records available"}
    official = df[df["classification"].isin(["OFFICIAL_API", "OFFICIAL_CSV"])]
    if official.empty:
        return {"status": "data_not_available", "reason": "Only non-official or DEMO rows present; excluded"}
    cols = [c for c in ["modal_price", "arrivals", "rainfall_mm", "temp_max", "temp_min"] if c in official.columns]
    if len(cols) < 2:
        return {"status": "data_not_available", "reason": "Insufficient numeric columns"}
    return {
        "status": "ok",
        "pearson_corr": official[cols].corr().round(4).to_dict(),
        "note": "Correlation reflects statistical association, not causation.",
    }
