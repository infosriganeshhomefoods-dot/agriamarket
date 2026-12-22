from typing import Any, Dict
import numpy as np
import pandas as pd
from scipy import stats


def compute_weather_trends(df: pd.DataFrame) -> Dict[str, Any]:
    work = df.copy()
    work["dt"] = pd.to_datetime(work["date"])
    work["year"] = work["dt"].dt.year
    work = work.sort_values(["district", "dt"])

    annual_rain = (
        work.groupby(["district", "year"])["rainfall_mm"].sum().round(2).unstack(fill_value=0.0).to_dict()
    )

    district_trends = []
    for district, grp in work.groupby("district"):
        x = np.arange(len(grp), dtype=float)
        tmax_slope, _, _, tmax_p, _ = stats.linregress(x, grp["temp_max"].astype(float))
        tmin_slope, _, _, tmin_p, _ = stats.linregress(x, grp["temp_min"].astype(float))
        district_trends.append(
            {
                "district": str(district),
                "days": int(len(grp)),
                "temp_max_mean": round(float(grp["temp_max"].mean()), 2),
                "temp_min_mean": round(float(grp["temp_min"].mean()), 2),
                "temp_max_slope_per_year": round(float(tmax_slope * 365.25), 4),
                "temp_max_p_value": round(float(tmax_p), 6),
                "temp_min_slope_per_year": round(float(tmin_slope * 365.25), 4),
                "temp_min_p_value": round(float(tmin_p), 6),
                "total_rain_mm": round(float(grp["rainfall_mm"].sum()), 2),
            }
        )

    return {"district_trends": district_trends, "annual_rainfall_mm": annual_rain}
