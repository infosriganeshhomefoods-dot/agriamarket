from typing import Any, Dict
import pandas as pd


def analyze_price_seasonality(df: pd.DataFrame) -> Dict[str, Any]:
    if df.empty or "classification" not in df.columns:
        return {"status": "data_not_available", "reason": "No official price records available"}
    official = df[df["classification"].isin(["OFFICIAL_API", "OFFICIAL_CSV"])].copy()
    if official.empty:
        return {"status": "data_not_available", "reason": "Only non-official or DEMO rows present; excluded"}
    official["month"] = pd.to_datetime(official["arrival_date"]).dt.month
    monthly = official.groupby(["commodity", "month"])["modal_price"].mean().round(2).reset_index()
    return {"status": "ok", "monthly": monthly.to_dict(orient="records")}
