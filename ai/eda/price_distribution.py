from typing import Any, Dict
import pandas as pd


def analyze_price_distribution(df: pd.DataFrame) -> Dict[str, Any]:
    if df.empty or "classification" not in df.columns:
        return {"status": "data_not_available", "reason": "No official price records available"}
    official = df[df["classification"].isin(["OFFICIAL_API", "OFFICIAL_CSV"])]
    if official.empty:
        return {"status": "data_not_available", "reason": "Only non-official or DEMO rows present; excluded"}
    q = official["modal_price"].quantile([0.05, 0.25, 0.5, 0.75, 0.95]).round(2).to_dict()
    return {"status": "ok", "quantiles": q}
