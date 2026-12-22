# Second-Level Technical Verification — AgriMarket Intelligence AI 2.0

**Audit Standard**: Strict code-level verification of `frontend/`, `backend/`, `ai/`, `data/`, and `powerbi/`. No implementation is marked "End-to-End Working" unless the frontend actually calls the backend/AI API and persists or computes real results.

---

## 1. Verified End-to-End vs UI-Only Status

| Module | Frontend → Backend → AI/DB Trace | Honest Classification | Critical Gap Found |
|---|---|---|---|
| **Auth & Roles** (`/login`, `/register`, `/settings`) | `auth.tsx` → `POST /api/auth/login`, `/register`, `DELETE /api/auth/me` → MongoDB `User` + `AuditLog` | **End-to-End Working** | None (in-memory JWT, bcrypt 12, Zod verified by Jest) |
| **Buyer & Admin Portals** (`/buyer`, `/admin`) | `buyer.tsx` → `POST /api/buyers`, `/requirements`; `admin.tsx` → `PUT /api/admin/rules/:crop`, `POST /api/admin/data/sync-live`, `GET /api/monitoring/live` | **Partially End-to-End** | `admin.tsx` does not render `GET /api/admin/buyers/pending` list or approve/reject buttons in UI |
| **Real-Time Monitoring** (`/`) | `index.tsx` polls `GET /api/monitoring/live` (15s) → Atlas counts + `ai/` `/health` + `open-meteo.com` weather | **End-to-End Working (Weather & Counts)** | Price counts include `20` `DEMO` rows (`seedPrices.js`) |
| **Market & 7-Day Forecast** (`/market`) | `useLiveMarketData.ts` calls `/api/prices/compare` & `/api/weather/latest` for top banner only; **charts (`PriceChart`, `ArrivalsChart`, `DriverBars`) read static `fixtures.ts`** | **UI Demo + Partial Live Banner** | Charts & forecast cards do not read `/api/prices/history` or `/api/prices/forecast` |
| **Direct Sell & Profit** (`/sell`) | Banner reads `/api/requirements` & lets farmer `POST /api/listings`; **ranked buyer table & profit ledger read static `fixtures.ts`** | **UI Demo + Partial Live Listing** | `POST /api/profit/compare`, `GET /api/listings/:id/matches`, `/offers` not wired in UI |
| **AI Agents Hub & Chatbot** (`/ai-agents`, `AiChatbot.tsx`) | Calls `POST /api/ai/run` → `ai/` `/agents/run` and `POST /api/ai/chat` → `ai/` `/chat` (with offline fallback) | **End-to-End Working (Baseline/Rule Engines)** | `/api/ai/*` routes lack `requireAuth` and rate limiting |
| **BI Analytics & DS Lab** (`/analytics`) | **All KPIs, 14d bars, ML benchmarks, SHAP drivers, and CSV export read static `fixtures.ts` & hardcoded arrays** | **UI Demonstration** | Does not call `POST /api/ai/ds-analyze` or `GET /api/prices/history` dynamically |
| **Crop Health & Soil** (`/health`) | **Pure local React state** (`confidence` slider, `DEMO_SENSOR`, local `if/else` rules); never calls `/api/health/*` | **UI Demonstration** (Backend routes exist & pass Jest separately) | Frontend not wired to `POST /api/health/leaf`, `/soil`, `/analyse` |
| **Storage & Preservation** (`/storage`) | **Pure local React state** (`GUIDANCE`, `DEMO_FACILITIES`); never calls `/api/storage/*` or `/api/guidance/:crop` | **UI Demonstration** (Backend routes exist) | Frontend not wired to `GET /api/storage/nearby` |
| **PMFBY Insurance** (`/insurance`) | **Pure local React state**; never calls `POST /api/insurance/drafts` or `/redirected` | **UI Demonstration** (Backend routes exist & pass Jest separately) | Frontend not wired to persist drafts in Atlas |

---

## 2. Special Advanced Data Science Verification

Inspected `ai/requirements.txt`, `ai/training/clean_and_merge.py`, `ai/training/train_price_models.py`, `ai/models/price_metrics.json`, `ai/app/routers/forecast.py`, `ai/app/routers/datascience.py`, `ai/app/routers/health.py`, and `ai/app/models_dl.py`:

- **Installed Packages (`ai/requirements.txt`)**: `fastapi`, `uvicorn`, `pydantic`, `numpy`, `pandas`, `scikit-learn`, `pillow`, `python-multipart`, `pytest`, `httpx`.
  - **Missing from `requirements.txt`**: `statsmodels`, `prophet`, `xgboost`, `lightgbm`, `tensorflow`, `torch`, `ultralytics`, `shap`, `pytesseract`, `pdf2image`.
- **Actual Dataset (`data/clean/merged_prices.csv`)**: **20 rows** total (`16` chilli rows from `2026-12-01` to `2026-12-16`, plus `1` row each for `tomato`, `onion`, `paddy`, `maize` on `2026-12-17`). All `20` rows have `source = DEMO`.
- **Feature Engineering (`train_price_models.py`)**: 9 features (`lag_1`, `lag_3`, `lag_7`, `rolling_mean_3`, `rolling_std_3`, `arrivals_lag_1`, `rain_lag_1`, `month`, `weekday`). Strict past-only lags (`shift()`), no future leakage.
- **Walk-Forward Validation (`price_metrics.json`)**:
  - `walk_forward_steps`: `5` (chilli `DEMO` only)
  - `naive_last_value`: **MAE `50.0`, RMSE `50.0`**
  - `random_forest`: **MAE `83.0`, RMSE `83.34`** *(worse than Naive)*
  - `gradient_boosting_quantile`: **MAE `64.69`, RMSE `69.46`** *(worse than Naive)*, **`interval_coverage: 0.0`** *(0% of actuals fell inside Q10–Q90 due to tiny 16-row synthetic linear series)*.
- **Model Persistence & Inference Gap**: `train_price_models.py` does **not** save `.joblib`/`.pkl` artifacts. `ai/app/routers/forecast.py` (`POST /forecast`) runs a **moving-average + 7-day linear-slope baseline**, not Random Forest or Gradient Boosting.
- **ARIMA / SARIMA / Prophet / XGBoost / LightGBM / LSTM**: **Not implemented** in `ai/`.
- **SHAP Explainability**: **Not installed or implemented** in `ai/`. Driver bars in `analytics.tsx` are static UI weights (`86%`, `72%`, `64%`, `48%`, `35%`).
- **Isolation Forest (`forecast.py` `/shock` & `agrimarket_agents.py`)**: **Implemented & verified** (`sklearn.ensemble.IsolationForest(contamination=0.1, random_state=42)` on price + arrivals when `len >= 10`).
- **Statistical Testing & Correlation (`datascience.py` `/ds/analyze`)**: **Implemented & verified** (`np.polyfit` slope, $R^2$, `std_dev`, CV%, 7d/30d means, `np.corrcoef`). Missing formal hypothesis p-value (`scipy.stats.pearsonr`).
- **Deep Learning (`models_dl.py`)**: `YOLOv8n` + `MobileNetV3-Large` endpoint runs **deterministic RGB color-ratio heuristics** (not trained `.pt`/`.h5` neural weights).
- **Soil OCR (`health.py` `/soil/ocr`)**: **Stub template** returning `None` fields and empty `raw_text`.
- **Data Drift & Retraining**: **Not implemented**.

---

## 3. Critical Data Verification
1. **Open-Meteo vs Mandi Prices**: `liveSyncJob.js` stores Open-Meteo data strictly in the `Weather` collection (`rainfallMm`, `tempMin`, `tempMax`, `source: 'open-meteo.com'`), **not** as mandi prices. (`30` live rows verified in Atlas).
2. **AGMARKNET / `data.gov.in`**: `syncDataGovPrices()` is coded against `api.data.gov.in` resource `9ef84268-d588-465a-a308-a864a43d0070`, currently **skipped** because `DATA_GOV_API_KEY` is empty in `backend/.env`.
3. **`DEMO` Exclusion Bug**: `GET /api/prices/compare` and `GET /api/prices/history` in `backend/src/routes/prices.js` **do NOT exclude `source: 'DEMO'`**. Because `seedPrices.js` inserted `20` `DEMO` rows into Atlas, `/api/prices/compare` currently returns `DEMO` rows alongside any future live rows (though the `source` field is returned).

---

## 4. Tests Executed & Exact Results
- **`ai/` (`python -m pytest -q`)**: **`16 passed, 0 failed`** (`test_agents`, `test_chatbot`, `test_cleaning`, `test_datascience`, `test_dl`, `test_health`, `test_ml`, `test_training`).
- **`backend/` (`npm test`)**: **3 suites passed, `18 passed, 0 failed`** (`auth.test.js`, `api.test.js`, `import.test.js` on `mongodb-memory-server`).
- **`frontend/` (`npx tsc --noEmit`)**: **`0` errors** (`vitest run` previously passed `17/17` tests across 6 files).

---

## 5. Critical Bugs & Risks
1. **Disconnected Frontend Modules**: `health.tsx`, `storage.tsx`, `insurance.tsx`, and `analytics.tsx` render local `DEMO` state instead of calling the existing `backend/` APIs.
2. **`DEMO` Mixing Risk**: `prices.js` does not filter `source: { $ne: 'DEMO' }` for live-only queries.
3. **Unauthenticated AI Gateway**: `backend/src/routes/aiAgents.js` (`/api/ai/run`, `/api/ai/chat`, `/api/ai/ds-analyze`) has no `requireAuth` or rate limiter.
4. **ML Inference vs Training Disconnect**: `forecast.py` does not load trained `scikit-learn` models, and RF/GB underperformed Naive on the 16-row `DEMO` dataset.
5. **Uninstalled ML/DL/OCR Libraries**: `xgboost`, `lightgbm`, `statsmodels`, `shap`, `ultralytics`, `tensorflow`, `pytesseract` are absent from `ai/requirements.txt`.

---

## 6. Revised Honest Completion Assessment
Using **strict end-to-end verification** (requiring Frontend ↔ Backend ↔ AI/DB integration, not just isolated files):

| Pillar | Revised Score | Transparent Calculation |
|---|---:|---|
| **Frontend UI & State** | **78%** | 13/13 routes built & tested, but 5 routes (`health`, `storage`, `insurance`, `analytics`, `market` charts) are not wired to live backend APIs |
| **Backend API & DB** | **90%** | 11/11 route modules + 18/18 models tested (`18/18` Jest), minus `DEMO` filter & `/api/ai/*` auth/rate-limit |
| **Live Data Pipelines** | **45%** | Open-Meteo live (`30` rows), `data.gov.in` coded but unauthenticated (`DATA_GOV_API_KEY` missing), `20` `DEMO` price rows |
| **Advanced Data Science & ML** | **28%** | `IsolationForest`, `/ds/analyze`, cleaning, and 2 baseline models on 16 `DEMO` rows work; missing multi-year data, ARIMA/XGB/LGBM/LSTM, `shap`, model persistence, trained DL weights, OCR, and drift detection |
| **Overall End-to-End System** | **60%** | Weighted software-only maturity (strong MERN + Auth + BI shell; Data Science/ML & frontend-to-backend wiring need real data and integration) |

---

## 7. Prioritized Development Roadmap
1. **Fix Security & Data Hygiene**: Add rate limiting + optional auth on `/api/ai/*`; add `?excludeDemo=true` / `source` filtering in `backend/src/routes/prices.js`.
2. **Wire Remaining Frontend Routes to Backend**: Connect `health.tsx` → `/api/health/*`, `storage.tsx` → `/api/storage/*`, `insurance.tsx` → `/api/insurance/drafts`, `market.tsx` charts → `/api/prices/history` & `/forecast`, and `analytics.tsx` → `/api/ai/ds-analyze`.
3. **Acquire Real Multi-Year AGMARKNET Data**: Add `DATA_GOV_API_KEY` and import >= 1–2 years of daily AP mandi prices into `data/raw/`.
4. **Upgrade `ai/` Forecasting & XAI**: Install `xgboost`, `lightgbm`, `statsmodels`, `shap`; persist best model (`.joblib`) only when it beats Naive MAE/RMSE; serve real SHAP explanations.
5. **Train Real DL & OCR**: Train `YOLOv8n` + `MobileNetV3` on PlantVillage + field photos in Colab and install `pytesseract` for Soil Health Card OCR.
