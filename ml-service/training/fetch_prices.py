"""Fetch mandi prices from data.gov.in / AGMARKNET open data API."""

import os
from datetime import UTC, datetime

import pandas as pd
import requests


def fetch_prices(commodity: str, state: str = "Andhra Pradesh", limit: int = 1000) -> tuple[pd.DataFrame, dict]:
    api_url = os.environ["DATA_GOV_URL"]
    api_key = os.environ["DATA_GOV_KEY"]
    rows = []
    offset = 0

    while True:
        resp = requests.get(
            api_url,
            params={
                "api-key": api_key,
                "format": "json",
                "limit": limit,
                "offset": offset,
                "filters[state.keyword]": state,
                "filters[commodity]": commodity,
            },
            timeout=30,
        )
        resp.raise_for_status()
        batch = resp.json().get("records", [])
        if not batch:
            break
        rows.extend(batch)
        offset += len(batch)

    meta = {
        "source": "data.gov.in",
        "commodity": commodity,
        "state": state,
        "downloaded_at": datetime.now(UTC).isoformat(),
        "record_count": len(rows),
    }
    return pd.DataFrame(rows), meta
