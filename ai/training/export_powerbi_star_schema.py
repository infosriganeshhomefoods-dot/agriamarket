"""Export a Senior Pro-Level Power BI Star Schema into powerbi/data/
from the 5-year AP & Telangana mandi dataset and Open-Meteo 5-year weather archive.

Tables generated:
- powerbi/data/DimDate.csv
- powerbi/data/DimCrop.csv
- powerbi/data/DimMarket.csv
- powerbi/data/FactMarketPrices.csv
"""

from __future__ import annotations

import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
PARQUET_PATH = ROOT / "ai" / "data" / "processed" / "hf_ap_ts_5yr_2021_2026.parquet"
WX_AP_PATH = ROOT / "ai" / "data" / "interim" / "weather_ap_5yr.csv"
WX_TS_PATH = ROOT / "ai" / "data" / "interim" / "weather_ts_5yr.csv"
PBI_DIR = ROOT / "powerbi" / "data"

CROP_GUIDANCE = {
    "paddy": ("Paddy", "Grains", "Most grains straw coloured", "12-14% moisture", "Dry to 12-14% moisture; clean, raised, moisture-proof storage"),
    "maize": ("Maize", "Grains", "Dry husk, hard grain", "12% moisture", "Dry to ~12%; control insects; hermetic storage bags"),
    "onion": ("Onion", "Vegetables", "Neck fall", "Ambient ventilated", "Cure in shade; ventilated storage"),
    "tomato": ("Tomato", "Vegetables", "Mature green to breaker stage", "12-15 C (mature green)", "Shade, crates, 12-15 C; process surplus into puree"),
    "chilli": ("Dry Chillies", "Spices", "Fully red for dry chilli", "10% moisture", "Dry to ~10% moisture; keep off damp floors; cold storage for long holding"),
}


def get_season(month: int) -> str:
    if month in (6, 7, 8, 9, 10):
        return "Kharif"
    if month in (11, 12, 1, 2, 3):
        return "Rabi"
    return "Zaid"


def export_star_schema() -> dict:
    PBI_DIR.mkdir(parents=True, exist_ok=True)
    df = pd.read_parquet(PARQUET_PATH)
    df["date"] = pd.to_datetime(df["arrival_date"])
    df["crop"] = df["normalized_commodity"].astype(str)

    # Weather join at (state, date) median + district exact where available
    ap = pd.read_csv(WX_AP_PATH)
    ap["state"] = "Andhra Pradesh"
    ap = ap.rename(columns={"rainfall_mm": "rain_mm"})[["date", "state", "district", "temp_max", "temp_min", "rain_mm"]]
    ts = pd.read_csv(WX_TS_PATH)[["date", "state", "district", "temp_max", "temp_min", "rain_mm"]]
    wx = pd.concat([ap, ts], ignore_index=True)
    wx["date"] = pd.to_datetime(wx["date"])
    state_wx = wx.groupby(["state", "date"], as_index=False)[["temp_max", "temp_min", "rain_mm"]].median()

    # DimDate
    dates = pd.date_range(df["date"].min(), df["date"].max(), freq="D")
    dim_date = pd.DataFrame({
        "DateKey": dates.strftime("%Y%m%d").astype(int),
        "Date": dates.strftime("%Y-%m-%d"),
        "Year": dates.year,
        "Quarter": "Q" + dates.quarter.astype(str),
        "Month": dates.month,
        "MonthName": dates.strftime("%b"),
        "YearMonth": dates.strftime("%Y-%m"),
        "WeekOfYear": dates.isocalendar().week.astype(int),
        "DayOfWeek": dates.strftime("%a"),
        "Season": [get_season(m) for m in dates.month],
    })
    dim_date.to_csv(PBI_DIR / "DimDate.csv", index=False)

    # DimCrop
    crop_rows = []
    for idx, (norm, (label, cat, h_sign, moisture, pres)) in enumerate(CROP_GUIDANCE.items(), start=1):
        crop_rows.append({
            "CropKey": idx,
            "NormalizedCrop": norm,
            "CropName": label,
            "Category": cat,
            "HarvestSign": h_sign,
            "TargetStorageCondition": moisture,
            "PreservationGuidance": pres,
        })
    dim_crop = pd.DataFrame(crop_rows)
    dim_crop.to_csv(PBI_DIR / "DimCrop.csv", index=False)
    crop_key_map = dict(zip(dim_crop["NormalizedCrop"], dim_crop["CropKey"]))

    # DimMarket
    mkt = (
        df.groupby(["state", "district", "market"], as_index=False)
        .agg(
            RecordCount=("modal_price", "count"),
            FirstDate=("arrival_date", "min"),
            LastDate=("arrival_date", "max"),
        )
        .sort_values(["state", "district", "market"])
        .reset_index(drop=True)
    )
    mkt.insert(0, "MarketKey", range(1, len(mkt) + 1))
    mkt.to_csv(PBI_DIR / "DimMarket.csv", index=False)
    mkt_key_map = {(r.state, r.district, r.market): int(r.MarketKey) for r in mkt.itertuples(index=False)}

    # FactMarketPrices (aggregated to daily market x crop x variety median for clean Power BI performance)
    fact = (
        df.groupby(["date", "state", "district", "market", "crop", "variety", "grade"], as_index=False)
        .agg(
            min_price=("min_price", "min"),
            max_price=("max_price", "max"),
            modal_price=("modal_price", "median"),
        )
        .merge(state_wx, on=["state", "date"], how="left")
    )
    fact["DateKey"] = fact["date"].dt.strftime("%Y%m%d").astype(int)
    fact["CropKey"] = fact["crop"].map(crop_key_map)
    fact["MarketKey"] = [
        mkt_key_map[(s, d, m)] for s, d, m in zip(fact["state"], fact["district"], fact["market"])
    ]
    fact["price_spread"] = (fact["max_price"] - fact["min_price"]).round(2)
    fact["price_spread_pct"] = ((fact["price_spread"] / fact["modal_price"]) * 100.0).round(2)
    fact["source_classification"] = "COMMUNITY_HISTORICAL"
    fact["date"] = fact["date"].dt.strftime("%Y-%m-%d")

    cols = [
        "DateKey", "CropKey", "MarketKey", "date", "state", "district", "market",
        "crop", "variety", "grade", "min_price", "max_price", "modal_price",
        "price_spread", "price_spread_pct", "temp_max", "temp_min", "rain_mm",
        "source_classification",
    ]
    fact[cols].to_csv(PBI_DIR / "FactMarketPrices.csv", index=False)

    return {
        "DimDate": int(len(dim_date)),
        "DimCrop": int(len(dim_crop)),
        "DimMarket": int(len(mkt)),
        "FactMarketPrices": int(len(fact)),
    }


if __name__ == "__main__":
    print(json.dumps(export_star_schema(), indent=2))
