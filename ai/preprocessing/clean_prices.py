from pathlib import Path
from typing import Any, Dict, List
import pandas as pd
from ingestion.source_registry import DataCategory
from preprocessing.detect_duplicates import detect_and_remove_duplicates
from preprocessing.missing_date_analysis import analyze_missing_dates
from preprocessing.normalize_crops import normalize_crop_name
from preprocessing.normalize_mandis import normalize_district_name, normalize_mandi_name
from preprocessing.validate_prices import validate_price_record


def clean_price_records(raw_records: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Validates, normalizes, flags IQR outliers (without deleting), separates DEMO
    from OFFICIAL records, and removes duplicates.
    """
    official_clean: List[Dict[str, Any]] = []
    demo_clean: List[Dict[str, Any]] = []
    rejected: List[Dict[str, Any]] = []

    for idx, row in enumerate(raw_records):
        ok, validated, reason = validate_price_record(row)
        if not ok or validated is None:
            rejected.append({"index": idx, "reason": reason, "raw": row})
            continue

        raw_market = str(row.get("market") or row.get("Market") or "").strip()
        raw_district = str(row.get("district") or row.get("District") or "").strip()
        raw_crop = str(row.get("commodity") or row.get("Commodity") or "").strip()
        if not raw_market or not raw_crop:
            rejected.append({"index": idx, "reason": "Missing market or commodity", "raw": row})
            continue

        record = {
            **validated,
            "state": str(row.get("state") or row.get("State") or "Andhra Pradesh").strip(),
            "district": normalize_district_name(raw_district),
            "raw_district": raw_district,
            "market": normalize_mandi_name(raw_market),
            "raw_market": raw_market,
            "commodity": normalize_crop_name(raw_crop),
            "raw_commodity": raw_crop,
            "variety": str(row.get("variety") or row.get("Variety") or "Standard").strip(),
            "grade": str(row.get("grade") or row.get("Grade") or "FAQ").strip(),
            "outlier_flag": False,
        }

        if record["classification"] == DataCategory.DEMO.value:
            demo_clean.append(record)
        else:
            official_clean.append(record)

    official_unique, official_dups = detect_and_remove_duplicates(official_clean)
    demo_unique, demo_dups = detect_and_remove_duplicates(demo_clean)

    _flag_iqr_outliers(official_unique)
    _flag_iqr_outliers(demo_unique)

    return {
        "official_records": official_unique,
        "official_duplicates": official_dups,
        "demo_records": demo_unique,
        "demo_duplicates": demo_dups,
        "rejected": rejected,
        "missing_date_summary": analyze_missing_dates(official_unique),
    }


def _flag_iqr_outliers(records: List[Dict[str, Any]]) -> None:
    if len(records) < 4:
        return
    df = pd.DataFrame(records)
    for commodity, grp in df.groupby("commodity"):
        if len(grp) < 4:
            continue
        q1 = grp["modal_price"].quantile(0.25)
        q3 = grp["modal_price"].quantile(0.75)
        iqr = q3 - q1
        low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
        for idx in grp.index:
            p = records[idx]["modal_price"]
            if p < low or p > high:
                records[idx]["outlier_flag"] = True


def audit_weather_csv(weather_csv: Path) -> Dict[str, Any]:
    df = pd.read_csv(weather_csv)
    expected = pd.date_range("2021-12-01", "2026-12-20", freq="D")
    per_district = []
    for district, grp in df.groupby("district"):
        actual_dates = pd.to_datetime(grp["date"]).nunique()
        missing = max(0, len(expected) - actual_dates)
        per_district.append(
            {
                "district": str(district),
                "rows": int(len(grp)),
                "expected_days": int(len(expected)),
                "missing_dates": int(missing),
                "duplicates": int(grp.duplicated(subset=["date"]).sum()),
                "nulls": int(grp[["temp_max", "temp_min", "rainfall_mm"]].isna().sum().sum()),
                "temp_inconsistent": int((grp["temp_min"] > grp["temp_max"]).sum()),
                "negative_rain": int((grp["rainfall_mm"] < 0).sum()),
            }
        )
    return {
        "total_rows": int(len(df)),
        "districts": per_district,
        "total_duplicates": int(df.duplicated(subset=["district", "date"]).sum()),
    }
