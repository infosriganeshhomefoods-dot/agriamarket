from typing import Any, Dict
import pandas as pd


def detect_weather_anomalies(df: pd.DataFrame, z_threshold: float = 3.0) -> Dict[str, Any]:
    work = df.copy()
    anomalies = []

    for district, grp in work.groupby("district"):
        rain_mean = float(grp["rainfall_mm"].mean())
        rain_std = float(grp["rainfall_mm"].std()) or 1.0
        tmax_mean = float(grp["temp_max"].mean())
        tmax_std = float(grp["temp_max"].std()) or 1.0

        heavy_rain = grp[(grp["rainfall_mm"] - rain_mean) / rain_std > z_threshold]
        heat_spikes = grp[(grp["temp_max"] - tmax_mean) / tmax_std > z_threshold]

        anomalies.append(
            {
                "district": str(district),
                "heavy_rain_days_z3": int(len(heavy_rain)),
                "max_daily_rain_mm": round(float(grp["rainfall_mm"].max()), 2),
                "heat_spike_days_z3": int(len(heat_spikes)),
                "max_temp_c": round(float(grp["temp_max"].max()), 2),
                "min_temp_c": round(float(grp["temp_min"].min()), 2),
            }
        )

    return {"z_threshold": z_threshold, "district_anomalies": anomalies}
