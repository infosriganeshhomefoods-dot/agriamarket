# Andhra Pradesh Mandi & 5-Year Historical Coverage Report (Phase 1)

**Status**: Baseline Discovery Report (`2026-12-22`) — **No 5-year historical price CSV has been imported yet.**

---

## 1. Current Verified Database & Local Dataset Coverage

| Dataset / Collection | Location | Observed Rows | Date Range | Crops Covered | Districts / Mandis | Source Classification |
|---|---|---:|---|---|---|---|
| **MongoDB `Price` & `data/clean/merged_prices.csv`** | Atlas + `data/clean/` | **20** | `2026-12-01` → `2026-12-17` | `chilli` (16), `tomato` (1), `onion` (1), `paddy` (1), `maize` (1) | Guntur, Madanapalle, Kurnool, Nellore, Nizamabad | **`DEMO` (Synthetic Fixture)** |
| **MongoDB `Weather`** | Atlas (`liveSyncJob.js`) | **30** | Recent 6-day window | N/A (weather only) | Guntur, Annamayya, Kurnool, Nellore, Nizamabad | **`LIVE` (`open-meteo.com`)** |
| **Open-Meteo 5-Year Archive Probe** | `archive-api.open-meteo.com` | **1,846** (probed) | `2021-12-01` → `2026-12-20` | N/A (weather only) | Guntur (expandable to all AP districts) | **`OFFICIAL_ARCHIVE` (Ready to ingest)** |
| **AGMARKNET / `data.gov.in` 5-Year Prices** | `api.data.gov.in` | **0** | Not yet fetched | Pending `DATA_GOV_API_KEY` or CSV | Pending AP mandi discovery | **`NOT_YET_INGESTED`** |

---

## 2. Five-Year Coverage Gap Summary
- **Weather Coverage**: **100% feasible (`1,846 / 1,846` days verified)** via Open-Meteo Archive API without an API key.
- **Mandi Price Coverage**: **0% verified historical coverage** in workspace (`20` `DEMO` rows only). True AP mandi × crop × year coverage (`%` of expected trading days per mandi from `2021–2026`) **cannot be claimed** until `DATA_GOV_API_KEY` is provided or official AGMARKNET CSVs are placed in `ai/data/raw/` and scanned.
- **Arrivals Quantity**: Must be treated as `null` when absent from `data.gov.in` daily responses; only populated when verified in official AGMARKNET exports.

---

## 3. Required Input to Proceed to Phase 2 Ingestion
To begin **Phase 2 (5-Year Ingestion & AP Mandi Discovery)**, please provide **either**:
1. Your `data.gov.in` API key (placed in `backend/.env` as `DATA_GOV_API_KEY=...`), **or**
2. Official AGMARKNET CSV exports for Andhra Pradesh (`2021–2026`) placed in `data/raw/` (or `ai/data/raw/`).

Once available, Phase 2 will discover all AP mandis, compute exact per-mandi/per-crop coverage percentages for `2021–2026`, and ingest all 5 years of Open-Meteo weather in parallel.
