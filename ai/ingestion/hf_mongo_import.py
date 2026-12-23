"""Import validated COMMUNITY_HISTORICAL (2021-2026 HF) records into MongoDB Atlas.
Uses $setOnInsert so existing OFFICIAL_API, OFFICIAL_CSV, SECONDARY_API, and DEMO
records are never overwritten.
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd
from pymongo import MongoClient, UpdateOne
from pymongo.errors import BulkWriteError

ROOT = Path(__file__).resolve().parents[2]
PARQUET_PATH = ROOT / "ai" / "data" / "processed" / "hf_ap_ts_5yr_2021_2026.parquet"
REPORT_PATH = ROOT / "ai" / "data" / "reports" / "hf_mongo_import_summary.json"


def load_mongo_uri() -> str:
    env_path = ROOT / "backend" / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() == "MONGODB_URI":
                return v.strip().strip('"').strip("'")
    uri = os.environ.get("MONGODB_URI", "").strip()
    if not uri:
        raise RuntimeError("MONGODB_URI not found in backend/.env or environment")
    return uri


def run_import(batch_size: int = 5000) -> dict:
    df = pd.read_parquet(PARQUET_PATH)
    client = MongoClient(load_mongo_uri(), serverSelectionTimeoutMS=30000)
    db = client.get_default_database()
    coll = db["prices"]

    existing_official = coll.count_documents({"classification": "OFFICIAL_CSV"})
    now = datetime.now(timezone.utc)

    upserted = 0
    matched_existing = 0
    ops = []

    for row in df.itertuples(index=False):
        dt = datetime.strptime(str(row.arrival_date), "%Y-%m-%d").replace(tzinfo=timezone.utc)
        flt = {
            "market": str(row.market),
            "commodity": str(row.normalized_commodity),
            "variety": str(row.variety),
            "date": dt,
        }
        doc = {
            "date": dt,
            "arrivalDate": dt,
            "state": str(row.state),
            "originalState": str(row.original_state),
            "district": str(row.district),
            "market": str(row.market),
            "commodity": str(row.normalized_commodity),
            "normalizedCommodity": str(row.normalized_commodity),
            "rawCommodity": str(row.commodity),
            "variety": str(row.variety),
            "grade": str(row.grade),
            "minPrice": float(row.min_price),
            "maxPrice": float(row.max_price),
            "modalPrice": float(row.modal_price),
            "priceUnit": "INR/quintal",
            "arrivals": None,
            "arrivalQuantity": None,
            "arrivalUnit": None,
            "source": "huggingface.co/datasets/DHIVAKARNAIDUSUNKARI/mandi-india-daily-prices-2001-2026",
            "sourceName": "HuggingFace India Mandi Daily Prices (2001-2026)",
            "sourceResourceId": "DHIVAKARNAIDUSUNKARI/mandi-india-daily-prices-2001-2026",
            "originalSourceDate": str(row.arrival_date),
            "classification": "COMMUNITY_HISTORICAL",
            "sourceClassification": "COMMUNITY_HISTORICAL",
            "fetchedAt": now,
            "createdAt": now,
            "updatedAt": now,
        }
        ops.append(UpdateOne(flt, {"$setOnInsert": doc}, upsert=True))
        if len(ops) >= batch_size:
            try:
                res = coll.bulk_write(ops, ordered=False)
                upserted += res.upserted_count
                matched_existing += res.matched_count
            except BulkWriteError as exc:
                upserted += exc.details.get("nUpserted", 0)
                matched_existing += exc.details.get("nMatched", 0) + len(exc.details.get("writeErrors", []))
            ops = []

    if ops:
        try:
            res = coll.bulk_write(ops, ordered=False)
            upserted += res.upserted_count
            matched_existing += res.matched_count
        except BulkWriteError as exc:
            upserted += exc.details.get("nUpserted", 0)
            matched_existing += exc.details.get("nMatched", 0) + len(exc.details.get("writeErrors", []))

    counts = list(
        coll.aggregate(
            [
                {"$group": {"_id": {"state": "$state", "classification": "$classification"}, "count": {"$sum": 1}}},
                {"$sort": {"_id.state": 1, "_id.classification": 1}},
            ]
        )
    )
    client.close()

    summary = {
        "imported_at": now.isoformat(),
        "parquet_rows": int(len(df)),
        "upserted_new": int(upserted),
        "skipped_existing": int(matched_existing),
        "official_csv_before": int(existing_official),
        "atlas_counts": [{"state": c["_id"].get("state"), "classification": c["_id"].get("classification"), "count": c["count"]} for c in counts],
    }
    REPORT_PATH.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


if __name__ == "__main__":
    print(json.dumps(run_import(), indent=2))
