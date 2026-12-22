from typing import Any, Dict
import pandas as pd


def compute_weather_seasonality(df: pd.DataFrame) -> Dict[str, Any]:
    work = df.copy()
    work["dt"] = pd.to_datetime(work["date"])
    work["month"] = work["dt"].dt.month

    monthly = (
        work.groupby("month")
        .agg(
            mean_temp_max=("temp_max", "mean"),
            mean_temp_min=("temp_min", "mean"),
            mean_daily_rain_mm=("rainfall_mm", "mean"),
            std_daily_rain_mm=("rainfall_mm", "std"),
        )
        .round(2)
        .reset_index()
        .to_dict(orient="records")
    )

    district_monthly_rain = (
        work.groupby(["district", "month"])["rainfall_mm"].mean().round(2).unstack(fill_value=0.0).to_dict()
    )

    return {
        "monthly_profile": monthly,
        "district_monthly_mean_rain_mm": district_monthly_rain,
    }
