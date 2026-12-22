from datetime import datetime
from typing import Any, Dict, Optional, Tuple
from ingestion.source_registry import DataCategory

VALID_PRICE_CATEGORIES = {
    DataCategory.OFFICIAL_API.value,
    DataCategory.OFFICIAL_CSV.value,
    DataCategory.DEMO.value,
    DataCategory.UNVERIFIED_SECONDARY.value,
}

ALLOWED_UNITS = {
    "rs/quintal": 1.0,
    "inr/quintal": 1.0,
    "₹/quintal": 1.0,
    "quintal": 1.0,
    "rs/kg": 100.0,
    "inr/kg": 100.0,
}


def parse_date_iso(raw_date: Any) -> Optional[str]:
    text = str(raw_date or "").strip()
    if not text:
        return None
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y"):
        try:
            return datetime.strptime(text[:10], fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None


def parse_positive_float(val: Any) -> Optional[float]:
    if val is None or str(val).strip() == "":
        return None
    try:
        num = float(val)
    except (TypeError, ValueError):
        return None
    return num if num > 0 else None


def parse_optional_nonneg_float(val: Any) -> Tuple[Optional[float], bool]:
    """Returns (value, valid). Missing arrivals remain None (never invented)."""
    if val is None or str(val).strip() == "":
        return None, True
    try:
        num = float(val)
    except (TypeError, ValueError):
        return None, False
    return (num, True) if num >= 0 else (None, False)


def validate_price_record(row: Dict[str, Any]) -> Tuple[bool, Optional[Dict[str, Any]], Optional[str]]:
    classification = str(row.get("_classification") or row.get("classification") or row.get("source") or "").strip()
    if classification == "DEMO":
        classification = DataCategory.DEMO.value
    if classification not in VALID_PRICE_CATEGORIES:
        return False, None, f"Invalid or missing source classification: {classification}"

    dt = parse_date_iso(row.get("arrival_date") or row.get("Arrival_Date") or row.get("date"))
    if not dt:
        return False, None, "Invalid or missing arrival_date"

    unit_raw = str(row.get("price_unit") or "rs/quintal").strip().lower()
    if unit_raw not in ALLOWED_UNITS:
        return False, None, f"Unsupported price unit: {unit_raw}"
    multiplier = ALLOWED_UNITS[unit_raw]

    min_p = parse_positive_float(
        row.get("min_price") or row.get("Min_Price") or row.get("Min_x0020_Price") or row.get("minPrice")
    )
    max_p = parse_positive_float(
        row.get("max_price") or row.get("Max_Price") or row.get("Max_x0020_Price") or row.get("maxPrice")
    )
    mod_p = parse_positive_float(
        row.get("modal_price") or row.get("Modal_Price") or row.get("Modal_x0020_Price") or row.get("modalPrice")
    )
    if min_p is None or max_p is None or mod_p is None:
        return False, None, "Missing or non-positive price"

    min_q = round(min_p * multiplier, 2)
    max_q = round(max_p * multiplier, 2)
    mod_q = round(mod_p * multiplier, 2)

    if not (min_q <= mod_q <= max_q):
        return False, None, f"Inconsistent min/modal/max prices: {min_q} <= {mod_q} <= {max_q} failed"

    arrivals, arr_ok = parse_optional_nonneg_float(row.get("arrivals") or row.get("Arrivals"))
    if not arr_ok:
        return False, None, "Negative or invalid arrivals quantity"

    return True, {
        "arrival_date": dt,
        "min_price": min_q,
        "max_price": max_q,
        "modal_price": mod_q,
        "price_unit": "INR/quintal",
        "arrivals": arrivals,
        "classification": classification,
        "source": str(row.get("_source") or row.get("source") or "unknown"),
        "batch_id": row.get("_batch_id"),
    }, None
