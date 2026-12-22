# Official Price Ingestion Report (Phase 5A)

**Audit Date**: `2026-12-22` · **Target Window**: `2021-12-01` to `2026-12-20` · **Target State**: Andhra Pradesh

## 1. Source Connectivity & Auth Probe
- **`DATA_GOV_API_KEY` in Environment**: **Not set (`False`)**.
- **`api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070` (Daily Mandi)**: Unauthenticated probe timed out (`httpx.ReadTimeout` at 15s); API key is required.
- **`api.data.gov.in/resource/35985678-0d79-46b4-9ed6-6f13308a1d24` (Variety-Wise Daily)**: Requires `DATA_GOV_API_KEY` for authenticated pagination.
- **`ai/data/raw/agmarknet/*.csv`**: **`0` official CSV files present**.

## 2. Actual Records Imported
- **Official Mandi Price Records Imported**: **`0`**
- **Existing Weather Dataset (`LIVE_WEATHER`)**: **`14,768`** rows (`8` AP districts, unchanged).
- **`DEMO` Fixtures**: **`20`** rows (kept strictly separate; excluded from official counts).

## 3. Exact Setup Steps to Unblock Official Ingestion
1. Register a free API key at https://data.gov.in/ and add `DATA_GOV_API_KEY=<your_key>` to `backend/.env` and `ai/.env` (never commit `.env`).
2. Or download AP state historical CSVs (`2021-12-01` to `2026-12-20`) for Tomato, Onion, Dry Chilli, Paddy, and Maize from https://agmarknet.gov.in/ into `ai/data/raw/agmarknet/`.
3. Run `cd ai && python -m ingestion.historical_import`.
