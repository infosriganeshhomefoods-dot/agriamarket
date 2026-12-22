from typing import Any, Dict
import pandas as pd


def analyze_mandis(df: pd.DataFrame) -> Dict[str, Any]:
    if df.empty or "classification" not in df.columns:
        return {"status": "data_not_available", "reason": "No official price records available"}
    official = df[df["classification"].isin(["OFFICIAL_API", "OFFICIAL_CSV"])]
    if official.empty:
        return {"status": "data_not_available", "reason": "Only non-official or DEMO rows present; excluded"}
    summary = official.groupby(["district", "market"])["modal_price"].agg(["count", "mean", "std"]).round(2)
    return {"status": "ok", "mandis": summary.reset_index().to_dict(orient="records")}
