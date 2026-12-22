import pandas as pd


def add_market_features(df: pd.DataFrame) -> pd.DataFrame:
    """Adds lagged mandi-relative price features without inventing arrivals."""
    if df.empty:
        return df.copy()
    work = df.copy()
    if "price_lag_1" in work.columns:
        crop_daily_mean = work.groupby(["commodity", "arrival_date"])["price_lag_1"].transform("mean")
        work["mandi_rel_price_lag_1"] = work["price_lag_1"] / crop_daily_mean.replace(0, pd.NA)
    return work
