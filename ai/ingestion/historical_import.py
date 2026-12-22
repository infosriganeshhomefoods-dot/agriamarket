import json
import logging
from pathlib import Path
from typing import Any, Dict, List
from ingestion.agmarknet_client import load_agmarknet_csvs
from ingestion.datagov_client import DataGovClient
from ingestion.mandi_discovery import discover_ap_mandis
from ingestion.source_registry import IngestionPaths, utc_now_iso
from ingestion.weather_import import import_five_year_weather

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)


def run_historical_import(ai_root: Path, docs_dir: Path) -> Dict[str, Any]:
    paths = IngestionPaths.from_ai_root(ai_root)
    batch_id = f"batch_{utc_now_iso()[:10].replace('-', '')}"
    checkpoint_file = paths.reports / "import_checkpoint.json"

    checkpoint: Dict[str, Any] = {}
    if checkpoint_file.exists():
        checkpoint = json.loads(checkpoint_file.read_text(encoding="utf-8"))

    # 1. Weather Archive (5 years, Open-Meteo)
    weather_summary = import_five_year_weather(paths, batch_id=batch_id)
    checkpoint["weather_last_run"] = utc_now_iso()
    checkpoint["weather_rows"] = weather_summary["total_weather_rows"]
    checkpoint_file.write_text(json.dumps(checkpoint, indent=2), encoding="utf-8")

    # 2. Official data.gov.in API
    dg_client = DataGovClient()
    dg_summary = dg_client.fetch_all_and_save_raw(paths.raw_datagov, batch_id=batch_id)

    # 3. Official AGMARKNET CSVs
    ag_summary = load_agmarknet_csvs(paths.raw_agmarknet, batch_id=batch_id)

    official_records: List[Dict[str, Any]] = []
    official_records.extend(dg_summary.get("records", []))
    official_records.extend(ag_summary.get("records", []))

    mandis = discover_ap_mandis(official_records)

    summary = {
        "batch_id": batch_id,
        "ran_at": utc_now_iso(),
        "weather": weather_summary,
        "data_gov": {k: v for k, v in dg_summary.items() if k != "records"},
        "agmarknet_csv": {k: v for k, v in ag_summary.items() if k != "records"},
        "official_price_records": len(official_records),
        "discovered_ap_mandis": len(mandis),
    }

    (paths.reports / "phase2_import_summary.json").write_text(
        json.dumps(summary, indent=2), encoding="utf-8"
    )
    checkpoint["last_batch"] = batch_id
    checkpoint["official_price_records"] = len(official_records)
    checkpoint_file.write_text(json.dumps(checkpoint, indent=2), encoding="utf-8")

    # Write Weather Coverage Report & AP Mandi Master Report
    _write_weather_report(docs_dir / "WEATHER_DATA_COVERAGE_REPORT.md", weather_summary)
    _write_mandi_master_report(docs_dir / "AP_MANDI_MASTER_REPORT.md", mandis, summary)

    return summary


def _write_weather_report(path: Path, weather_summary: Dict[str, Any]) -> None:
    lines = [
        "# Weather Data Coverage Report (2021-12-01 to 2026-12-20)",
        "",
        "- **Source**: `open-meteo.com` Historical Archive (`archive-api.open-meteo.com`)",
        "- **Classification**: `LIVE_WEATHER` (stored separately from mandi prices)",
        f"- **Total Daily Observations Imported**: **{weather_summary['total_weather_rows']}**",
        f"- **Consolidated Interim File**: `{weather_summary['output_csv']}`",
        "",
        "| District | Rows | First Date | Last Date | Status |",
        "|---|---:|---|---|---|",
    ]
    for d in weather_summary["districts"]:
        lines.append(
            f"| {d['district']} | {d['rows']} | {d.get('first_date')} | {d.get('last_date')} | {d['status']} |"
        )
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def _write_mandi_master_report(
    path: Path, mandis: List[Dict[str, Any]], summary: Dict[str, Any]
) -> None:
    lines = [
        "# Andhra Pradesh Mandi Master Report (Phase 2 Discovery)",
        "",
        f"- **Generated At**: `{summary['ran_at']}`",
        f"- **Official Price Records Ingested**: **{summary['official_price_records']}**",
        f"- **Discovered AP Mandis (from Official Sources)**: **{len(mandis)}**",
        f"- **`data.gov.in` API Status**: `{summary['data_gov']['status']}` ({summary['data_gov'].get('reason', 'ok')})",
        f"- **AGMARKNET CSV Status**: `{summary['agmarknet_csv']['status']}` ({summary['agmarknet_csv']['files']} files)",
        "",
    ]
    if not mandis:
        lines.append(
            "> **Blocker**: 0 official AP mandis discovered because `DATA_GOV_API_KEY` is not set and `ai/data/raw/agmarknet/` has no official CSVs. DEMO records are intentionally excluded."
        )
    else:
        lines.extend(
            [
                "| District | Mandi | Source | Classification | First Date | Last Date | Records |",
                "|---|---|---|---|---|---|---:|",
            ]
        )
        for m in mandis:
            lines.append(
                f"| {m['district']} | {m['market']} | {m['source']} | {m['classification']} | {m['first_date']} | {m['last_date']} | {m['record_count']} |"
            )
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[2]
    res = run_historical_import(root / "ai", root / "docs")
    print(json.dumps(res, indent=2))
