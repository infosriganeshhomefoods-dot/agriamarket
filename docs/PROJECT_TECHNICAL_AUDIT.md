# Project Technical Audit — AgriMarket Intelligence AI 2.0 (Phase 1)

**Audit Date**: `2026-12-22` · **Baseline Target**: Rolling 5-year AP historical dataset (`2021-12-01` to `2026-12-20`), Software-only scope (no IoT/hardware), English & Telugu.

---

## 1. Confirmation of Phase 1 Workspace Baseline
1. **Market Prices**: Confirmed `20` `DEMO` rows (`2026-12-01` to `2026-12-17`) in `data/clean/merged_prices.csv` and MongoDB `Price` collection. **0** official 5-year AP historical rows exist.
2. **Weather**: Confirmed `30` recent `open-meteo.com` rows in MongoDB `Weather` collection, and `archive-api.open-meteo.com` probed HTTP `200` with `1,846` daily observations (`2021-12-01` to `2026-12-20`) for Guntur.
3. **Mandi Sources**: Confirmed `DATA_GOV_API_KEY` is **not set** in `backend/.env`. Resource IDs `9ef84268-d588-465a-a308-a864a43d0070` (daily) and `35985678-0d79-46b4-9ed6-6f13308a1d24` (variety-wise) are not yet authenticated or paginated.
4. **Existing ML/DL**: Confirmed `ai/requirements.txt` has only `fastapi`, `uvicorn`, `pydantic`, `numpy`, `pandas`, `scikit-learn`, `pillow`, `python-multipart`, `pytest`, `httpx`. Missing `statsmodels`, `xgboost`, `lightgbm`, `shap`, `tensorflow`/`torch`, `ultralytics`, `pytesseract`. `price_metrics.json` reflects `5` walk-forward steps on `16` `DEMO` chilli rows (`Naive` MAE `50.0` beat `RandomForest` `83.0` and `GradientBoosting` `64.69` with `0.0` coverage).

---

## 2. Module-by-Module Technical Inspection

| Layer | Inspected Modules | Verified Status | Identified Gaps / Disconnections |
|---|---|---|---|
| **Frontend (`frontend/`)** | 13 routes + `AiChatbot.tsx` + `useLiveMarketData.ts` | React 19 + TanStack Start + Tailwind + Vitest (`17` passing) | `health.tsx`, `storage.tsx`, `insurance.tsx`, `analytics.tsx`, and `market.tsx`/`sell.tsx` charts use static `fixtures.ts` or local `DEMO` state rather than backend APIs |
| **Backend (`backend/`)** | 11 route files, 18 Mongoose models, `auth.js`, `liveSyncJob.js` | Express 5 + Mongoose 9 + Jest (`18` passing, `0` npm prod vulns) | `/api/prices/compare` & `/history` do not filter out `source: 'DEMO'`; `/api/ai/*` routes lack `requireAuth` & rate limiting; `DATA_GOV_API_KEY` unset |
| **AI / ML (`ai/`)** | `forecast.py`, `health.py`, `models_dl.py`, `datascience.py`, `agents.py`, `chatbot.py` | FastAPI + `pytest` (`16` passing), `IsolationForest`, `/ds/analyze` | `/forecast` uses moving-average slope instead of trained artifacts; `/leaf` uses RGB color heuristics; `/soil/ocr` is a stub; no `shap` or drift detection |
| **Database (MongoDB Atlas)** | `cluster0.h6uhs1t.mongodb.net/agrimarket` | Connected (`1` Admin, `20` `DEMO` prices, `30` `open-meteo.com` weather rows) | Missing `Mandi`, `Crop`, `ModelMetrics`, `DataImportLog`, `DataQualityReport`, `Anomaly`, `MarketRecommendation` collections |
