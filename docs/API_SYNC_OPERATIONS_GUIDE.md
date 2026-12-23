# API Sync Operations Guide

**Project:** AgriMarket Intelligence AI 2.0  
**Module:** `backend/src/jobs/indiaMandiSyncJob.js` & `backend/src/services/indiaMandiApi.js`

---

## 1. Environment Configuration

Configure the following variables in `backend/.env` (and in Render/hosting environment settings for production). **Never commit `.env` or expose keys in frontend code or logs.**

- `INDIA_API_BASE_URL=https://api.dharun.dev`
- `INDIA_API_KEY=<your-api-key>` *(currently unset in local `backend/.env`; `authConfigured` reports `false` until set)*
- `INDIA_MANDI_SYNC_INTERVAL_HOURS=3`

---

## 2. Automated & Manual Synchronization

- **Scheduled Sync:** `scheduleIndiaMandiSync()` starts automatically when the Express server boots (`backend/src/index.js`) and runs every `INDIA_MANDI_SYNC_INTERVAL_HOURS` hours (default: `3` hours).
- **Overlap Guard:** An in-memory lock (`isRunning`) prevents concurrent sync jobs from overlapping.
- **Manual Admin Trigger:** Authenticated admins can trigger an immediate sync from the Admin Dashboard (`/admin` -> **Sync India Mandi Now (Admin)**) or via `POST /api/mandi/sync` with an admin JWT bearer token. All manual triggers are recorded in `AuditLog`.
- **Status Inspection:** `GET /api/mandi/sync/status` returns `isRunning`, `authConfigured`, `intervalHours`, `lastRunAt`, `lastSuccessAt`, `nextScheduledAt`, `lastSourceDate`, `lastSummary`, and `lastError`.

---

## 3. Troubleshooting

| Symptom | Cause | Action |
| :--- | :--- | :--- |
| `authConfigured: false` in `/api/mandi/sync/status` | `INDIA_API_KEY` not set in `backend/.env` | Add `INDIA_API_KEY` to `backend/.env` and restart the Express server. |
| `429` or `5xx` from upstream | Upstream rate limit or transient outage | Client retries up to 3 times with exponential backoff; inspect `lastError` in `/api/mandi/sync/status`. |
| `POST /api/mandi/sync` returns `401` / `403` | Missing or non-admin JWT | Sign in with an `admin` role account before triggering manual sync. |
