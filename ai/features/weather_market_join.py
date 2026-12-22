import pandas as pd
from preprocessing.normalize_mandis import normalize_district_name


def join_weather_and_market(price_df: pd.DataFrame, weather_df: pd.DataFrame) -> pd.DataFrame:
    """
    Safely joins verified official price records with district weather by
    (normalized district, date). Preserves both sources independently.
    """
    if price_df.empty or "classification" not in price_df.columns:
        return pd.DataFrame()
    official = price_df[price_df["classification"].isin(["OFFICIAL_API", "OFFICIAL_CSV"])].copy()
    if official.empty:
        return pd.DataFrame()

    official["join_district"] = official["district"].map(normalize_district_name)
    official["join_date"] = pd.to_datetime(official["arrival_date"]).dt.strftime("%Y-%m-%d")

    w = weather_df.copy()
    w["join_district"] = w["district"].map(normalize_district_name)
    w["join_date"] = pd.to_datetime(w["date"]).dt.strftime("%Y-%m-%d")
    w = w.rename(columns={"source": "weather_source", "classification": "weather_classification"})

    weather_cols = [c for c in w.columns if c not in ("district", "date")]
    return official.merge(w[weather_cols], on=["join_district", "join_date"], how="left")
