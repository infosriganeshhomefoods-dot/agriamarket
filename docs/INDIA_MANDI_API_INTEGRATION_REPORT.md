# India Mandi API Integration Report

**Project:** AgriMarket Intelligence AI 2.0  
**Provider:** `https://api.dharun.dev` (`/v1/mandi`)  
**Documentation Endpoint:** `https://api.dharun.dev/docs/mandi` & `/openapi.json`  
**Scope:** Andhra Pradesh (all discovered districts and mandis) — Tomato, Onion, Dry Chillies, Paddy, Maize

---

## 1. Provider & Endpoint Verification

- **OpenAPI & Docs Probe:** `GET https://api.dharun.dev/openapi.json` and `GET https://api.dharun.dev/docs/mandi` returned `200 OK`.
- **Supported Query Parameters:** `commodity`, `state`, `district`, `market`, `date` (`YYYY-MM-DD`, rolling 30-day window), `limit` (`1..1000`, default `100`).
- **Authentication:** Supports `X-API-Key` and `Authorization: Bearer` headers (and `"security": [{}]` in OpenAPI).
  - **Local Env Status:** `INDIA_API_KEY` is **not set** in `backend/.env` (`authConfigured: false`). Authenticated `X-API-Key` flow is implemented in `backend/src/services/indiaMandiApi.js`, while `authConfigured` remains `false` until a key is configured in `backend/.env` and deployment environment settings.
- **Live Probe Results:**
  - `GET https://api.dharun.dev/v1/mandi?state=Andhra%20Pradesh&date=2026-12-22&limit=5` returned `200 OK` with `meta.total: 313`.
  - Live sync execution (`runIndiaMandiSync`) fetched `49` Andhra Pradesh rows for `2026-12-23`, filtered `25` target-crop records, and persisted `25` `SECONDARY_API` documents into MongoDB Atlas without modifying the `181` pre-existing records (`161` official CSV + `20` demo).

---

## 2. Backend Implementation

| Component | File Path | Responsibility |
| :--- | :--- | :--- |
| API Client | `backend/src/services/indiaMandiApi.js` | Reads `INDIA_API_KEY` / `INDIA_API_BASE_URL` from `process.env`, sends `X-API-Key` when configured, enforces 20s timeout + 3 retries with exponential backoff, normalizes target crops, validates min/modal/max prices, rejects invalid rows. |
| Sync Scheduler | `backend/src/jobs/indiaMandiSyncJob.js` | `runIndiaMandiSync`, `scheduleIndiaMandiSync` (default 3h via `INDIA_MANDI_SYNC_INTERVAL_HOURS`), `getIndiaMandiSyncStatus`, overlap lock (`isRunning`), strict protection against overwriting `OFFICIAL_API` or `OFFICIAL_CSV` records. |
| Data Model | `backend/src/models/Price.js` | Extended with `arrivalDate`, `normalizedCommodity`, `arrivalQuantity` (`null` when unavailable), `arrivalUnit`, `sourceName`, `sourceRecordId`, `originalSourceDate`, `sourceClassification`, and compound index `{ district: 1, normalizedCommodity: 1, date: -1 }`. |
| REST API Routes | `backend/src/routes/mandi.js` | Exposes `GET /api/mandi/prices`, `/latest`, `/commodities`, `/districts`, `/markets`, `/compare`, `/summary`, `/sync/status`, and admin-protected `POST /api/mandi/sync` (`requireAuth`, `requireRole('admin')`, `AuditLog`). |
| App Wiring | `backend/src/app.js`, `backend/src/index.js` | Mounts `/api/mandi` and starts `scheduleIndiaMandiSync` on server boot. |
| Env Template | `backend/.env.example` | Documents `INDIA_API_KEY`, `INDIA_API_BASE_URL`, and `INDIA_MANDI_SYNC_INTERVAL_HOURS=3` without secrets. |

---

## 3. Data Provenance & Separation

Records are classified explicitly via `sourceClassification`:
- `OFFICIAL_API`
- `OFFICIAL_CSV`
- `SECONDARY_API` (`india_mandi_api`)
- `DEMO`
- `UNVERIFIED_SECONDARY`

`runIndiaMandiSync` only upserts `SECONDARY_API` records and explicitly refuses to overwrite `OFFICIAL_API` or `OFFICIAL_CSV` records. Missing arrival quantities are stored as `null` rather than `0`.

---

## 4. Verification Summary

- **AI Tests (`cd ai; python -m pytest -q`):** `25 passed`.
- **Backend Tests (`cd backend; npm test`):** `4 suites passed, 21 passed` (including `backend/tests/mandi.test.js`).
- **Frontend Checks (`cd frontend; npx tsc --noEmit; npx eslint .; npx vitest run`):** `0` TypeScript errors, `0` ESLint errors, `6` test files / `17` Vitest tests passed.
