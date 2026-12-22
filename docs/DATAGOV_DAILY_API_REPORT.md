# `data.gov.in` Daily API Integration & Data Coverage Report

**Resource ID**: `9ef84268-d588-465a-a308-a864a43d0070`  
**Endpoint**: `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070`  
**Sample File Inspected**: `ai/data/raw/data_gov/9ef84268-d588-465a-a308-a864a43d0070.csv`

---

## 1. Inspected CSV Schema & Normalization
Actual columns in `9ef84268-d588-465a-a308-a864a43d0070.csv` (`17,743` India rows):
`State`, `District`, `Market`, `Commodity`, `Variety`, `Grade`, `Arrival_Date`, `Min_x0020_Price`, `Max_x0020_Price`, `Modal_x0020_Price`.
- **No `Arrivals` column**: Preserved as `null` (never invented).
- **Date format**: `DD/MM/YYYY` (`22/12/2026`).
- **Crop aliases mapped**: `Tomato` → `tomato`, `Onion` → `onion`, `Dry Chillies` → `chilli`, `Paddy(Common)` & `Paddy(Fine/Superfine/Grade A)` → `paddy`, `Maize` → `maize`.

## 2. Andhra Pradesh Coverage in Uploaded Sample
- **Total AP Rows**: `313` across `207` mandis and `27` AP districts — **single trading date (`22/12/2026`) only**.
- **Target Crops Imported (`OFFICIAL_CSV`)**: `161` records (`Paddy(Common)`: `77`, `Paddy(Fine/Superfine/Grade A)`: `28`, `Maize`: `39`, `Tomato`: `11`, `Dry Chillies`: `4`, `Onion`: `2`).
- **Critical Limitation**: This resource is a **current-day snapshot** (`1` day), **not** a 5-year historical archive. No forecasting models were trained on this 1-day snapshot.

## 3. Backend Integration & Security
- `backend/src/jobs/liveSyncJob.js`: `DATA_GOV_API_KEY` read from env (never exposed to `frontend/`), pagination, exponential-backoff retries, `20s` timeout, unique key `(market, commodity, variety, grade, date)`, strict `OFFICIAL` vs `DEMO` vs `LIVE_WEATHER` separation.
- `backend/src/index.js`: Configurable daily sync (`DATA_SYNC_INTERVAL_HOURS=24`).
- `backend/src/routes/health.js` & `frontend/src/routes/admin.tsx`: Displays `lastSyncAt`, `lastSyncError`, and `Official / DEMO / Weather` counts.
- **API Key Status**: `DATA_GOV_API_KEY` is still unset in `backend/.env`; live API polling activates automatically once set.
