"""Phase 3: Leakage-safe 5-year research dataset builder for AP & Telangana.

- Validates schemas with Pandera
- Joins past-only Open-Meteo weather (never future weather)
- Preserves missing arrival_quantity as NaN
- Produces chronological train / val / test splits for horizons 7, 15, 30
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import pandera.pandas as pa
from pandera.pandas import Check, Column, DataFrameSchema

ROOT = Path(__file__).resolve().parents[2]
PARQUET_IN = ROOT / "ai" / "data" / "processed" / "hf_ap_ts_5yr_2021_2026.parquet"
WX_AP_IN = ROOT / "ai" / "data" / "interim" / "weather_ap_5yr.csv"
WX_TS_IN = ROOT / "ai" / "data" / "interim" / "weather_ts_5yr.csv"
OUT_PARQUET = ROOT / "ai" / "data" / "processed" / "research_state_crop_daily.parquet"
OUT_SUMMARY = ROOT / "ai" / "data" / "reports" / "phase3_research_dataset_summary.json"

TRAIN_END = pd.Timestamp("2024-12-31")
VAL_END = pd.Timestamp("2025-09-30")

INPUT_SCHEMA = DataFrameSchema(
    {
        "state": Column(str, Check.isin(["Andhra Pradesh", "Telangana"])),
        "normalized_commodity": Column(str, Check.isin(["tomato", "onion", "chilli", "paddy", "maize"])),
        "min_price": Column(float, Check.gt(0)),
        "modal_price": Column(float, Check.gt(0)),
        "max_price": Column(float, Check.gt(0)),
    },
    coerce=True,
)


def get_season(month: int) -> str:
    if month in (6, 7, 8, 9, 10):
        return "Kharif"
    if month in (11, 12, 1, 2, 3):
        return "Rabi"
    return "Zaid"


def assign_split(dt: pd.Timestamp) -> str:
    if dt <= TRAIN_END:
        return "train"
    if dt <= VAL_END:
        return "val"
    return "test"


def build_features_for_group(grp: pd.DataFrame) -> pd.DataFrame:
    d = grp.sort_values("date").set_index("date").asfreq("D")
    d["state"] = d["state"].ffill().bfill()
    d["crop"] = d["crop"].ffill().bfill()
    d["is_observed"] = d["modal_price"].notna().astype(int)

    # Forward-fill observed prices up to 7 days for lag continuity; keep raw targets un-imputed
    raw_modal = d["modal_price"].copy()
    d["modal_price_ffill"] = raw_modal.ffill(limit=7)
    d["min_price"] = d["min_price"].ffill(limit=7)
    d["max_price"] = d["max_price"].ffill(limit=7)
    d["price_spread"] = d["max_price"] - d["min_price"]

    for lag in (1, 3, 7, 14, 28):
        d[f"price_lag_{lag}"] = d["modal_price_ffill"].shift(lag)
    for w in (7, 14, 30):
        d[f"rolling_mean_{w}"] = d["modal_price_ffill"].rolling(w, min_periods=3).mean()
        d[f"rolling_std_{w}"] = d["modal_price_ffill"].rolling(w, min_periods=3).std().fillna(0.0)

    d["pct_change_1d"] = d["modal_price_ffill"].pct_change(1).fillna(0.0)
    d["pct_change_7d"] = d["modal_price_ffill"].pct_change(7).fillna(0.0)

    # Past-only weather features
    d["rain_mm"] = d["rain_mm"].fillna(0.0)
    d["temp_max"] = d["temp_max"].ffill().bfill()
    d["temp_min"] = d["temp_min"].ffill().bfill()
    d["rain_lag_1"] = d["rain_mm"].shift(1).fillna(0.0)
    d["rain_lag_7"] = d["rain_mm"].shift(7).fillna(0.0)
    d["rain_rolling_7"] = d["rain_mm"].rolling(7, min_periods=1).sum()
    d["temp_max_rolling_7"] = d["temp_max"].rolling(7, min_periods=1).mean()
    rain_std = d["rain_mm"].expanding(min_periods=30).std().replace(0, np.nan)
    rain_mean = d["rain_mm"].expanding(min_periods=30).mean()
    d["rain_anomaly_z"] = ((d["rain_mm"] - rain_mean) / rain_std).fillna(0.0)

    # Temporal features
    d["day"] = d.index.day
    d["week"] = d.index.isocalendar().week.astype(int)
    d["month"] = d.index.month
    d["year"] = d.index.year
    d["day_of_week"] = d.index.dayofweek
    d["season"] = [get_season(m) for m in d.index.month]

    # Genuine arrivals unavailable -> keep NaN
    d["arrival_quantity"] = np.nan
    d["price_unit"] = "INR/quintal"
    d["source_classification"] = "COMMUNITY_HISTORICAL"

    # Multi-horizon targets (only genuine observed future prices)
    for h in (7, 15, 30):
        d[f"target_h{h}"] = raw_modal.shift(-h)

    d = d.reset_index()
    d["split"] = [assign_split(ts) for ts in d["date"]]
    return d


def build_research_dataset() -> dict:
    df = pd.read_parquet(PARQUET_IN)
    df = INPUT_SCHEMA.validate(df)
    assert (df["min_price"] <= df["modal_price"]).all() and (df["modal_price"] <= df["max_price"]).all()

    df["date"] = pd.to_datetime(df["arrival_date"])
    df["crop"] = df["normalized_commodity"].astype(str)

    ap = pd.read_csv(WX_AP_IN)
    ap["state"] = "Andhra Pradesh"
    ap = ap.rename(columns={"rainfall_mm": "rain_mm"})[["date", "state", "district", "temp_max", "temp_min", "rain_mm"]]
    ts = pd.read_csv(WX_TS_IN)[["date", "state", "district", "temp_max", "temp_min", "rain_mm"]]
    wx = pd.concat([ap, ts], ignore_index=True)
    wx["date"] = pd.to_datetime(wx["date"])
    state_wx = wx.groupby(["state", "date"], as_index=False)[["temp_max", "temp_min", "rain_mm"]].median()

    daily = (
        df.groupby(["state", "crop", "date"], as_index=False)
        .agg(min_price=("min_price", "min"), max_price=("max_price", "max"), modal_price=("modal_price", "median"))
        .merge(state_wx, on=["state", "date"], how="left")
    )

    parts = [build_features_for_group(grp) for _, grp in daily.groupby(["state", "crop"])]
    out = pd.concat(parts, ignore_index=True)
    OUT_PARQUET.parent.mkdir(parents=True, exist_ok=True)
    OUT_SUMMARY.parent.mkdir(parents=True, exist_ok=True)
    out.to_parquet(OUT_PARQUET, index=False)

    split_counts = {str(k): int(v) for k, v in out["split"].value_counts().to_dict().items()}
    summary = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_rows": int(len(out)),
        "observed_rows": int(out["is_observed"].sum()),
        "columns": int(len(out.columns)),
        "splits": split_counts,
        "date_min": out["date"].min().strftime("%Y-%m-%d"),
        "date_max": out["date"].max().strftime("%Y-%m-%d"),
        "series_count": int(out.groupby(["state", "crop"]).ngroups),
    }
    OUT_SUMMARY.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


if __name__ == "__main__":
    print(json.dumps(build_research_dataset(), indent=2))
