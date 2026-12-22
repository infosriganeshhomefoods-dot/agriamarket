"""Time-series feature engineering using strictly past values (no data leakage)."""

import pandas as pd

FEATURE_COLS = [
    "price",
    "lag_0",
    "lag_1",
    "lag_3",
    "lag_7",
    "lag_14",
    "lag_28",
    "mean_7",
    "std_7",
    "mean_14",
    "std_14",
    "mean_30",
    "std_30",
    "arrivals_7",
    "rain_7",
    "month",
    "dow",
]


def make_features(series_df: pd.DataFrame) -> pd.DataFrame:
    df = series_df.copy()
    if "date" in df.columns:
        df["date"] = pd.to_datetime(df["date"])
        df = df.sort_values("date").drop_duplicates(subset=["date"]).set_index("date")
    else:
        df.index = pd.to_datetime(df.index)
        df = df.sort_index()

    d = df.asfreq("D")
    d["price"] = d["modal_price"].ffill(limit=7)
    for lag in (0, 1, 3, 7, 14, 28):
        d[f"lag_{lag}"] = d["price"].shift(lag)
    for w in (7, 14, 30):
        d[f"mean_{w}"] = d["price"].rolling(w, min_periods=3).mean()
        d[f"std_{w}"] = d["price"].rolling(w, min_periods=3).std().fillna(0.0)

    arrivals = d["arrivals"] if "arrivals" in d.columns else pd.Series(0.0, index=d.index)
    rainfall = d["rainfall_mm"] if "rainfall_mm" in d.columns else pd.Series(0.0, index=d.index)
    d["arrivals_7"] = arrivals.fillna(0.0).rolling(7, min_periods=1).mean()
    d["rain_7"] = rainfall.fillna(0.0).rolling(7, min_periods=1).sum()
    d["month"] = d.index.month
    d["dow"] = d.index.day_of_week
    return d
