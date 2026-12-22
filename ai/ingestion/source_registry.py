from dataclasses import dataclass
from datetime import datetime, timezone
from enum import Enum
from pathlib import Path
from typing import Dict, List


class DataCategory(str, Enum):
    OFFICIAL_API = "OFFICIAL_API"
    OFFICIAL_CSV = "OFFICIAL_CSV"
    LIVE_WEATHER = "LIVE_WEATHER"
    DEMO = "DEMO"
    UNVERIFIED_SECONDARY = "UNVERIFIED_SECONDARY"
    PREDICTED = "PREDICTED"


DATAGOV_RESOURCES: Dict[str, str] = {
    "daily_mandi": "9ef84268-d588-465a-a308-a864a43d0070",
    "variety_wise_daily": "35985678-0d79-46b4-9ed6-6f13308a1d24",
}

TARGET_CROPS: List[str] = ["tomato", "onion", "chilli", "paddy", "maize"]

# Verified AP district reference coordinates for Open-Meteo weather archive
AP_WEATHER_DISTRICTS: List[Dict[str, object]] = [
    {"district": "Guntur", "lat": 16.3067, "lng": 80.4365},
    {"district": "Annamayya", "lat": 13.5503, "lng": 78.5029},
    {"district": "Kurnool", "lat": 15.8281, "lng": 78.0373},
    {"district": "Nellore", "lat": 14.4426, "lng": 79.9865},
    {"district": "Anantapur", "lat": 14.6819, "lng": 77.6006},
    {"district": "Visakhapatnam", "lat": 17.6868, "lng": 83.2185},
    {"district": "Krishna", "lat": 16.5062, "lng": 80.6480},
    {"district": "East Godavari", "lat": 17.0005, "lng": 81.8040},
]


@dataclass(frozen=True)
class IngestionPaths:
    root: Path
    raw_agmarknet: Path
    raw_datagov: Path
    raw_weather: Path
    interim: Path
    processed: Path
    reports: Path

    @classmethod
    def from_ai_root(cls, ai_root: Path) -> "IngestionPaths":
        data_dir = ai_root / "data"
        paths = cls(
            root=data_dir,
            raw_agmarknet=data_dir / "raw" / "agmarknet",
            raw_datagov=data_dir / "raw" / "data_gov",
            raw_weather=data_dir / "raw" / "weather",
            interim=data_dir / "interim",
            processed=data_dir / "processed",
            reports=data_dir / "reports",
        )
        for p in (
            paths.raw_agmarknet,
            paths.raw_datagov,
            paths.raw_weather,
            paths.interim,
            paths.processed,
            paths.reports,
        ):
            p.mkdir(parents=True, exist_ok=True)
        return paths


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()
