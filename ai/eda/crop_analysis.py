from typing import Any, Dict
import pandas as pd


def analyze_crops(df: pd.DataFrame) -> Dict[str, Any]:
    if df.empty or "classification" not in df.columns:
        return {"status": "data_not_available", "reason": "No official price records available"}
    official = df[df["classification"].isin(["OFFICIAL_API", "OFFICIAL_CSV"])]
    if official.empty:
        return {"status": "data_not_available", "reason": "Only non-official or DEMO rows present; excluded"}
    summary = official.groupby("commodity")["modal_price"].agg(["count", "mean", "std", "min", "max"]).round(2)
    return {"status": "ok", "crops": summary.to_dict(orient="index")}
