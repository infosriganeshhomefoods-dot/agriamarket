from typing import Any, Dict, List, Tuple


def detect_and_remove_duplicates(
    records: List[Dict[str, Any]],
) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    """
    Deduplicates on (market, commodity, variety, grade, arrival_date).
    Returns (unique_records, duplicate_records).
    """
    seen = set()
    unique: List[Dict[str, Any]] = []
    duplicates: List[Dict[str, Any]] = []

    for r in records:
        key = (
            str(r.get("market", "")).lower(),
            str(r.get("commodity", "")).lower(),
            str(r.get("variety", "Standard")).lower(),
            str(r.get("grade", "FAQ")).lower(),
            str(r.get("arrival_date", "")),
        )
        if key in seen:
            duplicates.append(r)
        else:
            seen.add(key)
            unique.append(r)

    return unique, duplicates
