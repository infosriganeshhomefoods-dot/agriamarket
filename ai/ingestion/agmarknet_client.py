import csv
from pathlib import Path
from typing import Any, Dict, List
from ingestion.source_registry import DataCategory, utc_now_iso


def load_agmarknet_csvs(raw_agmarknet_dir: Path, batch_id: str) -> Dict[str, Any]:
    """
    Reads official AGMARKNET CSV exports from ai/data/raw/agmarknet/ without
    modifying original files. Tags every record as OFFICIAL_CSV.
    """
    if not raw_agmarknet_dir.exists():
        return {"status": "empty", "files": 0, "records": []}

    csv_files = sorted(raw_agmarknet_dir.glob("*.csv"))
    if not csv_files:
        return {"status": "empty", "files": 0, "records": []}

    records: List[Dict[str, Any]] = []
    failed: List[Dict[str, Any]] = []
    retrieved_at = utc_now_iso()

    for fp in csv_files:
        with fp.open("r", encoding="utf-8-sig", newline="") as f:
            reader = csv.DictReader(f)
            for idx, row in enumerate(reader, start=2):
                if not row:
                    continue
                market = (row.get("Market") or row.get("market") or "").strip()
                commodity = (row.get("Commodity") or row.get("commodity") or "").strip()
                date_val = (row.get("Arrival_Date") or row.get("arrival_date") or row.get("date") or "").strip()
                if not market or not commodity or not date_val:
                    failed.append({"file": fp.name, "row": idx, "reason": "Missing market, commodity, or date"})
                    continue
                records.append(
                    {
                        **row,
                        "_source": "agmarknet_csv",
                        "_source_file": fp.name,
                        "_retrieved_at": retrieved_at,
                        "_batch_id": batch_id,
                        "_classification": DataCategory.OFFICIAL_CSV.value,
                    }
                )

    return {
        "status": "ok",
        "files": len(csv_files),
        "records_loaded": len(records),
        "failed_rows": failed,
        "records": records,
    }
