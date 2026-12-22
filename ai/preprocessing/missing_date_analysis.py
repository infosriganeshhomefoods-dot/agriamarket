import pandas as pd
from typing import Any, Dict, List


def analyze_missing_dates(records: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Calculates observed unique dates vs calendar span per (market, commodity).
    Does NOT interpolate missing official prices.
    """
    if not records:
        return []

    df = pd.DataFrame(records)
    df["dt"] = pd.to_datetime(df["arrival_date"])
    results: List[Dict[str, Any]] = []

    for (market, commodity), grp in df.groupby(["market", "commodity"]):
        first_dt = grp["dt"].min()
        last_dt = grp["dt"].max()
        calendar_days = int((last_dt - first_dt).days) + 1
        unique_days = int(grp["dt"].nunique())
        missing_calendar_days = max(0, calendar_days - unique_days)
        results.append(
            {
                "market": market,
                "commodity": commodity,
                "first_date": first_dt.strftime("%Y-%m-%d"),
                "last_date": last_dt.strftime("%Y-%m-%d"),
                "unique_trading_dates": unique_days,
                "calendar_span_days": calendar_days,
                "missing_calendar_days": missing_calendar_days,
                "calendar_coverage_pct": round((unique_days / calendar_days) * 100.0, 2) if calendar_days > 0 else 0.0,
            }
        )
    return results
