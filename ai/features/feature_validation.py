import pandas as pd


def validate_no_future_leakage(
    df: pd.DataFrame,
    group_col: str,
    date_col: str,
    raw_col: str,
    lag1_col: str,
) -> bool:
    """Verifies that lag1_col[t] == raw_col[t-1] within every group."""
    work = df.sort_values([group_col, date_col]).reset_index(drop=True)
    for _, grp in work.groupby(group_col):
        expected = grp[raw_col].shift(1)
        valid = grp[lag1_col].notna() & expected.notna()
        if not (grp.loc[valid, lag1_col] == expected.loc[valid]).all():
            return False
    return True


def enforce_cutoff(df: pd.DataFrame, date_col: str, cutoff_date: str) -> pd.DataFrame:
    work = df.copy()
    work["_dt"] = pd.to_datetime(work[date_col])
    filtered = work[work["_dt"] <= pd.to_datetime(cutoff_date)].drop(columns=["_dt"])
    return filtered.reset_index(drop=True)
