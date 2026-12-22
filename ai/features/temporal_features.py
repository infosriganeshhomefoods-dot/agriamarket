import pandas as pd


def _ap_season(month: int) -> str:
    if month in (6, 7, 8, 9, 10):
        return "kharif"
    if month in (11, 12, 1, 2):
        return "rabi"
    return "zaid_summer"


def add_temporal_features(df: pd.DataFrame, date_col: str = "date") -> pd.DataFrame:
    work = df.copy()
    dt = pd.to_datetime(work[date_col])
    work["day_of_week"] = dt.dt.weekday
    work["month"] = dt.dt.month
    work["quarter"] = dt.dt.quarter
    work["season"] = work["month"].map(_ap_season)
    return work
