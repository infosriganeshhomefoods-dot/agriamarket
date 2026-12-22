import csv
import json
import logging
import time
from pathlib import Path
from typing import Any, Dict, List
import httpx
from ingestion.source_registry import AP_WEATHER_DISTRICTS, DataCategory, IngestionPaths, utc_now_iso

logger = logging.getLogger(__name__)

OPEN_METEO_ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"


def import_five_year_weather(
    paths: IngestionPaths,
    start_date: str = "2021-12-01",
    end_date: str = "2026-12-20",
    batch_id: str = "weather_5yr",
) -> Dict[str, Any]:
    """
    Imports 5-year daily historical weather from Open-Meteo Archive API for AP
    district coordinates. Preserves immutable raw JSON per district and writes
    consolidated interim CSV tagged LIVE_WEATHER.
    """
    all_rows: List[Dict[str, Any]] = []
    district_summary: List[Dict[str, Any]] = []
    retrieved_at = utc_now_iso()

    for d in AP_WEATHER_DISTRICTS:
        district = str(d["district"])
        params = {
            "latitude": d["lat"],
            "longitude": d["lng"],
            "start_date": start_date,
            "end_date": end_date,
            "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum",
            "timezone": "Asia/Kolkata",
        }
        raw_file = paths.raw_weather / f"{district.lower().replace(' ', '_')}_{start_date}_{end_date}.json"

        payload = None
        if raw_file.exists():
            payload = json.loads(raw_file.read_text(encoding="utf-8"))
        else:
            for attempt in range(3):
                try:
                    with httpx.Client(timeout=30.0) as client:
                        resp = client.get(OPEN_METEO_ARCHIVE_URL, params=params)
                    resp.raise_for_status()
                    payload = resp.json()
                    raw_file.write_text(json.dumps(payload), encoding="utf-8")
                    break
                except (httpx.RequestError, httpx.HTTPStatusError) as exc:
                    logger.warning("Open-Meteo retry %d for %s: %s", attempt + 1, district, exc)
                    time.sleep(0.5 * (2**attempt))

        if not payload or "daily" not in payload:
            district_summary.append({"district": district, "rows": 0, "status": "failed"})
            continue

        daily = payload["daily"]
        times = daily.get("time", [])
        tmax = daily.get("temperature_2m_max", [])
        tmin = daily.get("temperature_2m_min", [])
        rain = daily.get("precipitation_sum", [])

        count = 0
        for i, dt in enumerate(times):
            all_rows.append(
                {
                    "date": dt,
                    "district": district,
                    "lat": d["lat"],
                    "lng": d["lng"],
                    "temp_max": tmax[i] if i < len(tmax) else None,
                    "temp_min": tmin[i] if i < len(tmin) else None,
                    "rainfall_mm": rain[i] if i < len(rain) else None,
                    "source": "open-meteo.com",
                    "classification": DataCategory.LIVE_WEATHER.value,
                    "batch_id": batch_id,
                    "retrieved_at": retrieved_at,
                }
            )
            count += 1

        district_summary.append(
            {
                "district": district,
                "rows": count,
                "first_date": times[0] if times else None,
                "last_date": times[-1] if times else None,
                "status": "ok",
            }
        )

    out_csv = paths.interim / "weather_ap_5yr.csv"
    if all_rows:
        with out_csv.open("w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=list(all_rows[0].keys()))
            writer.writeheader()
            writer.writerows(all_rows)

    return {
        "status": "ok",
        "total_weather_rows": len(all_rows),
        "districts": district_summary,
        "output_csv": str(out_csv),
    }


if __name__ == "__main__":
    ai_root = Path(__file__).resolve().parents[1]
    res = import_five_year_weather(IngestionPaths.from_ai_root(ai_root))
    print(json.dumps(res, indent=2))
