import pandas as pd


def build_price_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Computes leak-free price features strictly on OFFICIAL_API / OFFICIAL_CSV rows.
    """
    if df.empty or "classification" not in df.columns:
        return pd.DataFrame()
    official = df[df["classification"].isin(["OFFICIAL_API", "OFFICIAL_CSV"])].copy()
    if official.empty:
        return pd.DataFrame()

    official["dt"] = pd.to_datetime(official["arrival_date"])
    official = official.sort_values(["market", "commodity", "dt"]).reset_index(drop=True)

    parts = []
    for _, grp in official.groupby(["market", "commodity"], sort=False):
        g = grp.copy()
        for lag in (1, 3, 7, 14, 30):
            g[f"price_lag_{lag}"] = g["modal_price"].shift(lag)
        for win in (7, 14, 30):
            g[f"price_roll_mean_{win}"] = g["modal_price"].shift(1).rolling(win).mean()
            g[f"price_roll_std_{win}"] = g["modal_price"].shift(1).rolling(win).std()
        g["price_volatility_7d"] = g["price_roll_std_7"] / g["price_roll_mean_7"].replace(0, pd.NA)
        parts.append(g)

    return pd.concat(parts, ignore_index=True)
