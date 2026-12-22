import json
import logging
import os
import time
from pathlib import Path
from typing import Any, Dict, List, Optional
import httpx
from ingestion.source_registry import DATAGOV_RESOURCES, DataCategory, utc_now_iso

logger = logging.getLogger(__name__)


class DataGovAuthError(RuntimeError):
    """Raised when DATA_GOV_API_KEY is missing."""


def _load_env_key(key_name: str) -> str:
    val = os.getenv(key_name, "").strip()
    if val:
        return val
    ai_root = Path(__file__).resolve().parents[1]
    for env_path in (ai_root / ".env", ai_root.parent / "backend" / ".env"):
        if env_path.exists():
            for line in env_path.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k.strip() == key_name and v.strip():
                    return v.strip().strip('"').strip("'")
    return ""


class DataGovClient:
    BASE_URL = "https://api.data.gov.in/resource"

    def __init__(
        self,
        api_key: Optional[str] = None,
        timeout_sec: float = 20.0,
        max_retries: int = 3,
        rate_limit_sec: float = 0.25,
    ):
        self.api_key = api_key if api_key is not None else _load_env_key("DATA_GOV_API_KEY")
        self.timeout_sec = timeout_sec
        self.max_retries = max_retries
        self.rate_limit_sec = rate_limit_sec

    def has_credentials(self) -> bool:
        return bool(self.api_key)

    def fetch_page(
        self,
        resource_key: str,
        offset: int = 0,
        limit: int = 100,
        state: str = "Andhra Pradesh",
        commodity: Optional[str] = None,
    ) -> Dict[str, Any]:
        if not self.has_credentials():
            raise DataGovAuthError("DATA_GOV_API_KEY is not set in environment")

        resource_id = DATAGOV_RESOURCES.get(resource_key, resource_key)
        params: Dict[str, Any] = {
            "api-key": self.api_key,
            "format": "json",
            "offset": offset,
            "limit": limit,
            "filters[state]": state,
        }
        if commodity:
            params["filters[commodity]"] = commodity

        last_err: Optional[Exception] = None
        for attempt in range(self.max_retries):
            try:
                with httpx.Client(timeout=self.timeout_sec) as client:
                    resp = client.get(f"{self.BASE_URL}/{resource_id}", params=params)
                if resp.status_code == 429 or resp.status_code >= 500:
                    raise httpx.HTTPStatusError(
                        f"Retryable status {resp.status_code}",
                        request=resp.request,
                        response=resp,
                    )
                resp.raise_for_status()
                return resp.json()
            except (httpx.RequestError, httpx.HTTPStatusError) as exc:
                last_err = exc
                wait = (2**attempt) * 0.5
                logger.warning("data.gov.in request failed (attempt %d): %s", attempt + 1, exc)
                time.sleep(wait)

        raise RuntimeError(f"data.gov.in request failed after {self.max_retries} attempts: {last_err}")

    def fetch_all_and_save_raw(
        self,
        raw_dir: Path,
        batch_id: str,
        resource_key: str = "variety_wise_daily",
        state: str = "Andhra Pradesh",
        max_pages: int = 50,
        limit: int = 100,
    ) -> Dict[str, Any]:
        if not self.has_credentials():
            return {
                "status": "blocked_missing_api_key",
                "source": "data.gov.in",
                "resource_id": DATAGOV_RESOURCES.get(resource_key, resource_key),
                "records_fetched": 0,
                "reason": "DATA_GOV_API_KEY is not set in environment",
            }

        raw_dir.mkdir(parents=True, exist_ok=True)
        resource_id = DATAGOV_RESOURCES.get(resource_key, resource_key)
        all_records: List[Dict[str, Any]] = []
        offset = 0

        for page in range(max_pages):
            payload = self.fetch_page(resource_key=resource_key, offset=offset, limit=limit, state=state)
            records = payload.get("records", [])
            raw_file = raw_dir / f"{batch_id}_{resource_key}_page_{page}.json"
            raw_file.write_text(json.dumps(payload, indent=2), encoding="utf-8")
            if not records:
                break
            retrieved_at = utc_now_iso()
            for r in records:
                all_records.append(
                    {
                        **r,
                        "source_name": "data.gov.in",
                        "source_resource_id": resource_id,
                        "source_url": f"{self.BASE_URL}/{resource_id}",
                        "fetched_at": retrieved_at,
                        "_source": "data.gov.in",
                        "_resource_id": resource_id,
                        "_retrieved_at": retrieved_at,
                        "_batch_id": batch_id,
                        "_classification": DataCategory.OFFICIAL_API.value,
                    }
                )
            if len(records) < limit:
                break
            offset += limit
            time.sleep(self.rate_limit_sec)

        return {
            "status": "ok",
            "source": "data.gov.in",
            "resource_id": resource_id,
            "records_fetched": len(all_records),
            "records": all_records,
        }
