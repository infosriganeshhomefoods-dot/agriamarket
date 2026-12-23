"""Download, audit, filter, and validate 2021-2026 Hugging Face mandi parquet files
for Andhra Pradesh and Telangana across the 5 target crops.

Classification: COMMUNITY_HISTORICAL (non-official compiled dataset).
"""

from __future__ import annotations

import json
import os
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = ROOT / "ai" / "data" / "raw" / "hf_mandi"
PROCESSED_DIR = ROOT / "ai" / "data" / "processed"
REPORTS_DIR = ROOT / "ai" / "data" / "reports"

HF_BASE = (
    "https://huggingface.co/datasets/DHIVAKARNAIDUSUNKARI/"
    "mandi-india-daily-prices-2001-2026/resolve/main/data/mandi_daily_by_year"
)
YEARS = [2021, 2022, 2023, 2024, 2025, 2026]
START_DATE = pd.Timestamp("2021-12-01")
END_DATE = pd.Timestamp("2026-12-20")

STATE_MAP = {
    "andhra pradesh": "Andhra Pradesh",
    "telangana": "Telangana",
}

CROP_MAP = {
    "tomato": "tomato",
    "onion": "onion",
    "dry chillies": "chilli",
    "dry chilli": "chilli",
    "chilli": "chilli",
    "chillies": "chilli",
    "paddy": "paddy",
    "paddy(common)": "paddy",
    "paddy (common)": "paddy",
    "paddy(dhan)(common)": "paddy",
    "paddy (dhan)(common)": "paddy",
    "paddy(dhan)(basmati)": "paddy",
    "paddy (dhan)(basmati)": "paddy",
    "paddy(fine/superfine/grade a)": "paddy",
    "paddy (fine/superfine/grade a)": "paddy",
    "maize": "maize",
    "corn": "maize",
}


def download_year_parquet(year: int, force: bool = False) -> Path:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    dest = RAW_DIR / f"mandi_daily_{year}.parquet"
    if dest.exists() and dest.stat().st_size > 0 and not force:
        return dest
    url = f"{HF_BASE}/mandi_daily_{year}.parquet"
    req = urllib.request.Request(url, headers={"User-Agent": "AgriMarket-AI-2.0/1.0"})
    with urllib.request.urlopen(req, timeout=180) as resp, open(dest, "wb") as f:
        while True:
            chunk = resp.read(1024 * 1024)
            if not chunk:
                break
            f.write(chunk)
    return dest


def normalize_columns(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df.columns = [str(c).strip().lower().replace(" ", "_") for c in df.columns]
    rename_map = {}
    for cand, target in [
        ("arrival_date", "date"),
        ("price_date", "date"),
        ("min_price", "min_price"),
        ("max_price", "max_price"),
        ("modal_price", "modal_price"),
        ("state", "state"),
        ("district", "district"),
        ("market", "market"),
        ("commodity", "commodity"),
        ("variety", "variety"),
        ("grade", "grade"),
    ]:
        if cand in df.columns and target not in df.columns:
            rename_map[cand] = target
    if rename_map:
        df = df.rename(columns=rename_map)
    return df


def run_acquisition_and_audit() -> dict[str, Any]:
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)

    yearly_stats: list[dict[str, Any]] = []
    filtered_frames: list[pd.DataFrame] = []
    schema_info: dict[str, str] = {}

    for yr in YEARS:
        path = download_year_parquet(yr)
        df = pd.read_parquet(path)
        if not schema_info:
            schema_info = {str(k): str(v) for k, v in df.dtypes.items()}
        df = normalize_columns(df)
        raw_rows = int(len(df))

        df["state_norm"] = df["state"].astype(str).str.strip().str.lower().map(STATE_MAP)
        df_st = df[df["state_norm"].notna()].copy()
        state_rows = int(len(df_st))

        df_st["crop_norm"] = (
            df_st["commodity"].astype(str).str.strip().str.lower().map(CROP_MAP)
        )
        df_crop = df_st[df_st["crop_norm"].notna()].copy()
        crop_rows = int(len(df_crop))

        df_crop["parsed_date"] = pd.to_datetime(df_crop["date"], errors="coerce")
        invalid_dates = int(df_crop["parsed_date"].isna().sum())
        df_crop = df_crop[df_crop["parsed_date"].notna()].copy()
        df_crop = df_crop[
            (df_crop["parsed_date"] >= START_DATE) & (df_crop["parsed_date"] <= END_DATE)
        ].copy()
        in_window_rows = int(len(df_crop))

        for col in ("min_price", "max_price", "modal_price"):
            df_crop[col] = pd.to_numeric(df_crop[col], errors="coerce")

        valid_mask = (
            (df_crop["min_price"] > 0)
            & (df_crop["max_price"] > 0)
            & (df_crop["modal_price"] > 0)
            & (df_crop["min_price"] <= df_crop["modal_price"])
            & (df_crop["modal_price"] <= df_crop["max_price"])
        )
        invalid_prices = int((~valid_mask).sum())
        df_valid = df_crop[valid_mask].copy()

        yearly_stats.append(
            {
                "year": yr,
                "file_bytes": int(path.stat().st_size),
                "raw_rows": raw_rows,
                "ap_tg_rows": state_rows,
                "target_crop_rows": crop_rows,
                "in_window_rows": in_window_rows,
                "invalid_dates": invalid_dates,
                "invalid_prices": invalid_prices,
                "valid_rows": int(len(df_valid)),
            }
        )
        if not df_valid.empty:
            filtered_frames.append(df_valid)

    combined = (
        pd.concat(filtered_frames, ignore_index=True)
        if filtered_frames
        else pd.DataFrame()
    )

    dedup_removed = 0
    if not combined.empty:
        combined["variety"] = combined.get("variety", "Standard").fillna("Standard").astype(str).str.strip()
        combined["grade"] = combined.get("grade", "FAQ").fillna("FAQ").astype(str).str.strip()
        combined["district"] = combined["district"].fillna("Unknown").astype(str).str.strip()
        combined["market"] = combined["market"].fillna("Unknown").astype(str).str.strip()
        combined["original_state"] = combined["state"].astype(str).str.strip()
        combined["state"] = combined["state_norm"]
        combined["normalized_commodity"] = combined["crop_norm"]
        combined["arrival_date"] = combined["parsed_date"].dt.strftime("%Y-%m-%d")

        before_dedup = len(combined)
        combined = combined.drop_duplicates(
            subset=["state", "district", "market", "normalized_commodity", "variety", "grade", "arrival_date"],
            keep="first",
        ).copy()
        dedup_removed = int(before_dedup - len(combined))

        out_parquet = PROCESSED_DIR / "hf_ap_ts_5yr_2021_2026.parquet"
        combined.to_parquet(out_parquet, index=False)

    state_summary = {}
    crop_summary = {}
    if not combined.empty:
        for st, grp in combined.groupby("state"):
            state_summary[str(st)] = {
                "rows": int(len(grp)),
                "districts": int(grp["district"].nunique()),
                "markets": int(grp["market"].nunique()),
                "min_date": str(grp["arrival_date"].min()),
                "max_date": str(grp["arrival_date"].max()),
                "unique_dates": int(grp["arrival_date"].nunique()),
            }
        for cp, grp in combined.groupby("normalized_commodity"):
            crop_summary[str(cp)] = {
                "rows": int(len(grp)),
                "states": sorted(grp["state"].unique().tolist()),
                "districts": int(grp["district"].nunique()),
                "markets": int(grp["market"].nunique()),
                "min_date": str(grp["arrival_date"].min()),
                "max_date": str(grp["arrival_date"].max()),
            }

    summary = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source_dataset": "DHIVAKARNAIDUSUNKARI/mandi-india-daily-prices-2001-2026",
        "classification": "COMMUNITY_HISTORICAL",
        "period": {"start": "2021-12-01", "end": "2026-12-20"},
        "schema": schema_info,
        "yearly_stats": yearly_stats,
        "total_raw_rows": sum(y["raw_rows"] for y in yearly_stats),
        "total_valid_before_dedup": sum(y["valid_rows"] for y in yearly_stats),
        "duplicates_removed": dedup_removed,
        "final_clean_rows": int(len(combined)),
        "by_state": state_summary,
        "by_crop": crop_summary,
    }

    report_path = REPORTS_DIR / "hf_5yr_audit_summary.json"
    report_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


if __name__ == "__main__":
    res = run_acquisition_and_audit()
    print(json.dumps(res, indent=2))
