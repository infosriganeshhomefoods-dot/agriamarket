from typing import Any, Dict
import pandas as pd


def analyze_price_volatility(df: pd.DataFrame) -> Dict[str, Any]:
    if df.empty or "classification" not in df.columns:
        return {"status": "data_not_available", "reason": "No official price records available"}
    official = df[df["classification"].isin(["OFFICIAL_API", "OFFICIAL_CSV"])]
    if official.empty:
        return {"status": "data_not_available", "reason": "Only non-official or DEMO rows present; excluded"}
    stats = official.groupby("commodity")["modal_price"].agg(["mean", "std"])
    stats["cv_pct"] = ((stats["std"] / stats["mean"]) * 100).round(2)
    return {"status": "ok", "volatility": stats.round(2).to_dict(orient="index")}
