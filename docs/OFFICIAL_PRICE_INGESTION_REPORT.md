# Official Price Ingestion Report (Phase 5B)

**Verification Date**: `2026-12-22` · **Target Period**: `2021-12-01` to `2026-12-20` · **State**: Andhra Pradesh

## 1. Source Verification Results
- `https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi` (`9ef84268-d588-465a-a308-a864a43d0070`): Portal page **HTTP 200**; API endpoint requires `DATA_GOV_API_KEY` (unauthenticated call timed out at 15s).
- `https://data.gov.in/resource/variety-wise-daily-market-prices-data-commodity` (`35985678-0d79-46b4-9ed6-6f13308a1d24`): Portal page **HTTP 200**; API endpoint requires `DATA_GOV_API_KEY`.
- `https://agmarknet.gov.in/`: Portal **HTTP 200**; interactive web export only (no unauthenticated bulk 5-year CSV download URL).
- **`DATA_GOV_API_KEY` Check (`backend/.env`, `ai/.env`)**: **Not set (`False`)** · **`ai/data/raw/agmarknet/*.csv`**: **`0` files**.

## 2. Actual Records Imported
- **Official Mandi Price Records Imported**: **`0`**
- **Weather Observations (`LIVE_WEATHER`, unchanged)**: **`14,768`** (`8` AP districts, `2021-12-01` → `2026-12-20`).
- **`DEMO` Fixtures (kept separate)**: **`20`** rows.

## 3. Exact Next Action to Unblock
1. Register a free API key at https://data.gov.in/ and add `DATA_GOV_API_KEY=<your_key>` to `backend/.env` or `ai/.env`, **or**
2. Export official AP historical CSVs (`2021-12-01` to `2026-12-20`) from https://agmarknet.gov.in/ into `ai/data/raw/agmarknet/`.
3. Run `cd ai && python -m ingestion.historical_import`.
