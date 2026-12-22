import pandas as pd


def build_weather_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Computes leak-free weather features per district using strict past-only shifts.
    All lag and rolling features for date t use observations <= t - 1.
    """
    work = df.copy()
    work["dt"] = pd.to_datetime(work["date"])
    work = work.sort_values(["district", "dt"]).reset_index(drop=True)

    parts = []
    for _, grp in work.groupby("district", sort=False):
        g = grp.copy()
        g["temp_range_lag_1"] = (g["temp_max"] - g["temp_min"]).shift(1)
        for lag in (1, 3, 7, 14):
            g[f"temp_max_lag_{lag}"] = g["temp_max"].shift(lag)
            g[f"temp_min_lag_{lag}"] = g["temp_min"].shift(lag)
            g[f"rain_lag_{lag}"] = g["rainfall_mm"].shift(lag)

        g["rain_roll_7d"] = g["rainfall_mm"].shift(1).rolling(7).sum()
        g["rain_roll_14d"] = g["rainfall_mm"].shift(1).rolling(14).sum()
        g["temp_max_roll_7d"] = g["temp_max"].shift(1).rolling(7).mean()
        g["temp_min_roll_7d"] = g["temp_min"].shift(1).rolling(7).mean()

        rain_hist_mean = g["rainfall_mm"].shift(1).expanding(min_periods=14).mean()
        rain_hist_std = g["rainfall_mm"].shift(1).expanding(min_periods=14).std().replace(0, 1.0)
        g["rain_anomaly_z"] = (g["rainfall_mm"].shift(1) - rain_hist_mean) / rain_hist_std
        parts.append(g)

    return pd.concat(parts, ignore_index=True)
