from typing import Any, Dict, List


def discover_ap_mandis(records: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Discovers Andhra Pradesh districts, mandis, commodities, and observed date
    bounds strictly from verified OFFICIAL_API / OFFICIAL_CSV records.
    """
    mandis: Dict[str, Dict[str, Any]] = {}

    for r in records:
        state = str(r.get("state") or r.get("State") or "").strip()
        if state and "andhra" not in state.lower():
            continue
        district = str(r.get("district") or r.get("District") or "").strip()
        market = str(r.get("market") or r.get("Market") or "").strip()
        commodity = str(r.get("commodity") or r.get("Commodity") or "").strip().lower()
        dt = str(r.get("arrival_date") or r.get("Arrival_Date") or r.get("date") or "").strip()
        if not market:
            continue

        key = f"{district.lower()}::{market.lower()}"
        if key not in mandis:
            mandis[key] = {
                "state": state or "Andhra Pradesh",
                "district": district,
                "market": market,
                "source": r.get("_source", "unknown"),
                "classification": r.get("_classification", "UNKNOWN"),
                "first_date": dt or None,
                "last_date": dt or None,
                "commodities": set(),
                "record_count": 0,
            }
        entry = mandis[key]
        entry["record_count"] += 1
        if commodity:
            entry["commodities"].add(commodity)
        if dt:
            if not entry["first_date"] or dt < entry["first_date"]:
                entry["first_date"] = dt
            if not entry["last_date"] or dt > entry["last_date"]:
                entry["last_date"] = dt

    result = []
    for item in sorted(mandis.values(), key=lambda x: (x["district"], x["market"])):
        result.append({**item, "commodities": sorted(item["commodities"])})
    return result
