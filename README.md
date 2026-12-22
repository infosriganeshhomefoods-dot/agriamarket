# AgriMarket Intelligence AI 2.0

**AI-Powered Crop Price Prediction, Direct Selling, Data Science Analytics, and Crop Health Support for Smart Farming**

> **Technical Audit Baseline**: This `README.md` documents the verified codebase in this workspace (`182` active monorepo files across `frontend/`, `backend/`, `ai/`, `powerbi/`, `data/`, `docs/`, `iot/`), clearly distinguishing **implemented**, **partially implemented**, and **planned/Colab-ready** components without fabricating accuracy or live market prices.

---

## 1. Project Title & Overview
**AgriMarket Intelligence AI 2.0** is a bilingual (**తెలుగు & English** + **हिन्दी** AI Assistant) full-stack agricultural intelligence platform built on a 3-tier **MERN + Python FastAPI AI + Power BI** architecture.

## 2. Problem Statement
Farmers frequently sell produce without visibility into short-term mandi price swings, arrival gluts, post-harvest spoilage, or intermediary commissions, while crop health, soil reports, storage discovery, and insurance preparation remain fragmented and mostly in English.

## 3. Project Objectives
1. Forecast 7-day crop prices with uncertainty intervals (`low`, `mid`, `high`) and walk-forward validation against naive baselines.
2. Detect price anomalies/shocks and explain feature drivers.
3. Quantify supply-demand signals (`Supply Index = last7DayArrivals / normalArrivals`).
4. Connect farmers directly with **admin-verified** industry buyers while protecting farmer phone numbers until offer acceptance.
5. Compare net profit (`gross - commission - fees - transport - packing - storage - cultivationCost`) side by side.
6. Screen leaf photos (`YOLOv8n` + `MobileNetV3-Large` / `EfficientNetB0` Colab notebooks) and correlate with confirmed Soil Health Card values.
7. Provide preservation guidance, nearby verified storage search, PMFBY insurance draft preparation (never auto-submitted), and Telugu/English voice assistance.

## 4. Target Users
- **Farmer**: Check forecasts/signals, publish listings, compare profit, manage offers, screen leaves, confirm soil reports, draft insurance, manage optional IoT devices.
- **Industry Buyer**: Submit company profile for verification, post requirements (after admin approval), send offers.
- **Administrator**: Verify/reject buyers, publish source-backed storage/guidance/soil rules, import/sync market datasets, inspect monitoring & audit logs.

## 5. Key Features
- Bilingual UI (`te` / `en`) + Telugu/English speech synthesis & voice input fallback.
- 5-Agent AI Orchestrator (`Price Forecast`, `Shock Explainer`, `Leaf Screening`, `Soil & IoT Diagnostic`, `Direct Buyer Match & Store-or-Sell`).
- Statistical Data Science endpoint (`POST /ds/analyze`) & Power BI Star-Schema assets (`powerbi/`).
- Multi-language AI Chatbot (`te`, `en`, `hi`) floating widget (`AiChatbot.tsx`).
- Live `open-meteo.com` weather sync + `data.gov.in` AGMARKNET API ingestion pipeline.

## 6. Technology Stack
| Layer | Verified Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, TanStack Start / TanStack Router, Vite 8, Tailwind CSS v4, shadcn/ui, Vitest, React Testing Library |
| **Backend** | Node.js 22, Express 5, Mongoose 9, MongoDB Atlas, JWT (`HS256`), `bcryptjs`, Zod 4, Helmet, `express-rate-limit`, Multer, Jest, Supertest |
| **AI / Data Science** | Python 3.13, FastAPI, Uvicorn, NumPy, Pandas, scikit-learn (`RandomForestRegressor`, `GradientBoostingRegressor`, `IsolationForest`), Pillow, pytest |
| **BI & Analytics** | Microsoft Power BI (`measures.dax`, `powerquery_transform.m`, Star Schema CSV) |
| **Deployment** | Render Blueprint (`render.yaml`), Netlify (`frontend/netlify.toml`) |

---

## 7. Complete Folder Structure
Active monorepo: **182 source files** (excluding `node_modules/`, `.git/`, `dist/`, `.netlify/`, `__pycache__/`, and legacy pre-rename `agriamarket/`).

| Folder | File Count | Purpose |
|---|---:|---|
| Root config & docs | 6 | `.env.example`, `.gitignore`, `package.json`, `render.yaml`, `README.md`, `CHINNU_README.md` |
| `frontend/` | 85 | React/TanStack Start web app, UI components, routes, hooks, tests |
| `backend/` | 51 | Express REST API, 18 Mongoose models, middleware, jobs, Jest tests |
| `ai/` | 25 | FastAPI AI/ML/DL/DS service, 5-agent orchestrator, notebooks, pytest tests |
| `docs/` | 5 (+2 audit docs) | API docs, coverage matrix, deployment, user manual, audit & traceability |
| `data/` | 4 | Raw & cleaned `DEMO` CSVs and data dictionary |
| `powerbi/` | 4 | Power BI CSV, Power Query M script, DAX measures, Star-Schema guide |
| `iot/` | 2 | Optional hardware-ready ESP32 Arduino sketch (out of software-only scope) |

---

## 8. Detailed File & Module Inventory (Meaningful Source Files)

### Root Files
| File | Type | Purpose & Functionality | Connections | Status | Importance |
|---|---|---|---|---|---|
| `package.json` | JSON | Workspace helper scripts (`dev:*`, `test:*`, `seed`) | `frontend/`, `backend/` | Complete | Medium |
| `render.yaml` | YAML | Render Blueprint for `backend`, `ai`, `frontend` | Render Cloud | Complete | High |
| `.env.example` | Env | Root reference environment variable names | All services | Complete | High |
| `.gitignore` | Git | Excludes `node_modules/`, `.env`, caches | Git | Complete | Critical |
| `README.md` / `CHINNU_README.md` | MD | Technical audit & scratch-to-end guide | Documentation | Complete | High |

### Backend (`backend/`)
| File | Type | Purpose & Functionality | Connections | Status | Importance |
|---|---|---|---|---|---|
| `src/index.js` | JS | Connects MongoDB Atlas & starts Express | `config/db.js`, `app.js` | Complete | Critical |
| `src/app.js` | JS | Configures Helmet, CORS, JSON parser, all `/api` routes, error handler | `routes/*`, `middleware/*` | Complete | Critical |
| `src/config/db.js` | JS | Mongoose connection with `sanitizeFilter: true` | `models/*` | Complete | Critical |
| `src/config/env.js` | JS | Loads env vars (`PORT`, `MONGODB_URI`, `JWT_SECRET`, etc.) | `dotenv` | Complete | Critical |
| `src/middleware/auth.js` | JS | `HS256` 1h JWT verification, `requireAuth`, `requireRole` | `User` model | Complete | Critical |
| `src/middleware/rateLimit.js` | JS | Auth, upload, and IoT rate limiters | `express-rate-limit` | Complete | High |
| `src/middleware/errorHandler.js` | JS | Maps Multer `413` & generic JSON `{ message }` errors | `app.js` | Complete | High |
| `src/validators/auth.js` | JS | Zod validation for Indian phone, consent, profile updates | `routes/auth.js` | Complete | Critical |
| `src/models/*.js` (18 models + `index.js`) | JS | Mongoose schemas with timestamps, enums, bounds & 2dsphere/unique indexes | MongoDB Atlas | Complete | Critical |
| `src/routes/auth.js` | JS | `/register`, `/login`, `/me` (GET/PATCH/DELETE + `AuditLog`) | `User`, `AuditLog` | Complete | Critical |
| `src/routes/prices.js` | JS | `/meta/crops`, `/prices/history`, `/prices/compare`, `/prices/signals`, `/prices/forecast`, `/weather/latest` | `Price`, `Weather`, `Forecast`, `mlClient` | Complete | Critical |
| `src/routes/marketplace.js` | JS | Listings, buyers, requirements, matches, offers, hidden-until-accepted contact, reports, `/profit/compare` | `Listing`, `Buyer`, `Requirement`, `Offer`, `formulas.js` | Complete | Critical |
| `src/routes/storage.js` | JS | Geo nearby storage (`$near`), published guidance, store-or-sell decision | `Storage`, `Guidance`, `formulas.js` | Complete | High |
| `src/routes/healthCheck.js` | JS | Leaf upload (5MB/type check), soil OCR, soil confirm (2yr warning), `/health/analyse`, `/health/history` | `Diagnosis`, `SoilReport`, `CropRule`, `mlClient` | Complete | High |
| `src/routes/insurance.js` | JS | PMFBY draft CRUD & `/redirected` (`submitted: false`) | `InsuranceDraft` | Complete | High |
| `src/routes/iot.js` | JS | Optional device registration (SHA-256 key) & reading ingestion | `Device`, `Reading` | Complete | Medium (Optional) |
| `src/routes/admin.js` & `adminImport.js` | JS | Buyer verification, sourced storage/guidance/rules, CSV import, `/sync-live`, monitoring, audit | `AuditLog`, `liveSyncJob.js` | Complete | Critical |
| `src/routes/aiAgents.js` | JS | Proxies `/api/ai/models`, `/api/ai/run`, `/api/ai/chat`, `/api/ai/ds-analyze` | `mlClient.js` → `ai/` | Complete | High |
| `src/routes/health.js` | JS | `/api/health` & `/api/monitoring/live` (Atlas counts + AI health) | MongoDB + `ai/` | Complete | High |
| `src/jobs/liveSyncJob.js` & `dailyDataJob.js` | JS | Live `open-meteo.com` weather sync & `data.gov.in` mandi price sync | `Weather`, `Price` | Complete (API key needed for `data.gov.in`) | Critical |
| `src/utils/formulas.js` | JS | Pure business formulas (`calcProfitOption`, `calcSupplyIndex`, `calcMatchScore`, `calcStoreGain`) | `marketplace.js`, `prices.js`, `storage.js` | Complete | Critical |
| `src/scripts/seedAdmin.js` & `seedPrices.js` | JS | Seeds Admin user & `data/clean/merged_prices.csv` (`DEMO`) | MongoDB Atlas | Complete | Medium |
| `tests/*.test.js` (3 suites) | JS | `auth.test.js`, `api.test.js`, `import.test.js` (18 Jest + Supertest tests) | `mongodb-memory-server` | Complete | Critical |

### AI & Data Science (`ai/`)
| File | Type | Purpose & Functionality | Connections | Status | Importance |
|---|---|---|---|---|---|
| `app/main.py` | Python | FastAPI app mounting all routers + `/health` | `routers/*` | Complete | Critical |
| `app/security.py` | Python | Enforces `x-api-key` header on AI routes | All routers | Complete | Critical |
| `app/routers/forecast.py` | Python | `/forecast` (7d baseline trend/band, requires >=14d) & `/shock` (`IsolationForest`) | `backend/services/mlClient.js` | Partial (baseline model; no ARIMA/LSTM/XGBoost inference yet) | Critical |
| `app/models_dl.py` & `routers/health.py` | Python | `/leaf` (`YOLOv8n` + `MobileNetV3-Large` baseline heuristic + `0.65` gate), `/soil/ocr` (template), `/analyse` | `healthCheck.js` | Partial (awaiting trained weights & Tesseract OCR binary) | High |
| `app/routers/datascience.py` | Python | `/ds/analyze` (Pearson `r`, linear trend slope, $R^2$, CV%, 7d/30d means) | `aiAgents.js` | Complete | High |
| `app/agents/agrimarket_agents.py` & `routers/agents.py` | Python | 5-Agent orchestrator (`/agents/models`, `/agents/run`) | `aiAgents.js` | Complete | High |
| `app/routers/chatbot.py` | Python | Multi-language (`te`/`en`/`hi`) intent router (`/chat`) | `AiChatbot.tsx` | Complete (rule-based NLP) | Medium |
| `training/clean_and_merge.py` | Python | Cleans CSV, deduplicates `(market, commodity, variety, date)`, merges weather | `data/raw/`, `data/clean/` | Complete | Critical |
| `training/train_price_models.py` | Python | Walk-forward evaluation (`Naive`, `RandomForest`, `GradientBoostingRegressor` quantile) | `models/price_metrics.json` | Partial (tested on `DEMO` 16d data) | Critical |
| `notebooks/01_eda_and_cleaning.ipynb`, `02_*`, `03_*` | ipynb | EDA checks & Colab GPU training notebooks (`EfficientNetB0`, `YOLOv8n`, `MobileNetV3`) | Colab / Jupyter | Partial (Colab training pending dataset) | High |
| `tests/*.py` (7 suites) | Python | 16 pytest tests (`agents`, `chatbot`, `cleaning`, `datascience`, `dl`, `health`, `ml`, `training`) | `app/`, `training/` | Complete | Critical |

### Frontend (`frontend/`)
| File | Type | Purpose & Functionality | Connections | Status | Importance |
|---|---|---|---|---|---|
| `src/routes/__root.tsx` | TSX | Root layout with `AuthProvider`, `DashboardSidebar`, `SiteHeader`, `SiteFooter`, `AiChatbot` | All routes | Complete | Critical |
| `src/components/site/shell.tsx` | TSX | Sidebar nav, Top bar, Language switcher (`te`/`en`), `SampleNotice` | `auth.tsx`, `i18n.tsx` | Complete | Critical |
| `src/components/site/AiChatbot.tsx` | TSX | Floating `te`/`en`/`hi` chatbot with `SpeechRecognition` & `speak()` | `/api/ai/chat` | Complete | High |
| `src/routes/index.tsx` | TSX | Hero, 15s live monitoring strip (`/api/monitoring/live`), 5-crop strip, worked example | `fixtures.ts`, `decisions.ts` | Complete | Critical |
| `src/routes/ai-agents.tsx` | TSX | Final Year Project AI Hub, Visual Architecture Tree, live pipeline runner | `/api/ai/run` | Complete | High |
| `src/routes/analytics.tsx` | TSX | Power BI KPIs, 14d trend & arrivals bars, ML benchmarks, SHAP drivers, CSV export | `decisions.ts`, `fixtures.ts` | Complete (`DEMO` data) | High |
| `src/routes/market.tsx` & `sell.tsx` | TSX | Live MongoDB feed banner + 7d forecast, shock alert, buyer match & profit ledger | `useLiveMarketData.ts`, `decisions.ts` | Complete (`DEMO` + live Atlas) | Critical |
| `src/routes/health.tsx`, `storage.tsx`, `insurance.tsx` | TSX | Leaf/Soil screening, 5-crop preservation & geo storage, PMFBY draft + redirect | `fixtures.ts`, `speech.ts` | Complete (UI + API-ready) | High |
| `src/routes/login.tsx`, `register.tsx`, `buyer.tsx`, `admin.tsx`, `settings.tsx` | TSX | In-memory JWT auth, Buyer profile/requirements, Admin rules/monitoring/live sync, DPDP delete | `/api/auth/*`, `/api/buyers`, `/api/admin/*` | Complete | Critical |
| `src/lib/decisions.ts`, `auth.tsx`, `i18n.tsx`, `speech.ts`, `useLiveMarketData.ts` | TS/TSX | Pure business rules, in-memory JWT client, bilingual dictionary, TTS, live polling hook | Routes & components | Complete | Critical |

---

## 9–12. Architecture & Data Flow

```mermaid
flowchart LR
  U["Farmer / Buyer / Admin (React 19 + Vite)"] -->|"HTTPS JSON + Bearer JWT"| B["Backend API (Express + Mongoose)"]
  B -->|"x-api-key"| AI["AI Service (FastAPI + scikit-learn + Pillow)"]
  B <-->|"Mongoose + sanitizeFilter"| DB[("MongoDB Atlas")]
  J["liveSyncJob.js"] -->|"HTTPS JSON"| OM["Open-Meteo API (LIVE)"]
  J -->|"API Key"| DG["data.gov.in AGMARKNET"]
  J --> DB
  PBI["Power BI Desktop"] <-->|"CSV / Power Query M"| FE["/analytics CSV Export"]
```

- **Frontend Architecture**: Uses TanStack Start + React 19 + TypeScript (Note: this evolved from the report's plain React Router SPA into TanStack Start, while keeping the Vite + Tailwind + shadcn/ui stack).
- **Backend Architecture**: Express 5 REST API (`/api`), Zod validation, `bcrypt` cost 12, `HS256` 1-hour JWT kept in React memory (`auth.tsx`, never `localStorage`).
- **Database Architecture**: 18 Mongoose models in `backend/src/models/` with `timestamps: true`, `2dsphere` geospatial indexes (`Storage`, `Listing`, `Buyer`), and compound unique indexes (`Price`, `Weather`, `CropRule`).

---

## 13. API Documentation
See full endpoint specification in [docs/API.md](docs/API.md). Core groups: `/api/auth/*`, `/api/prices/*`, `/api/weather/latest`, `/api/listings`, `/api/buyers`, `/api/requirements`, `/api/offers/*`, `/api/profit/compare`, `/api/storage/*`, `/api/guidance/:crop`, `/api/health/*`, `/api/insurance/*`, `/api/admin/*`, `/api/ai/*`, `/api/monitoring/live`.

## 14. Application Execution Flow
1. `backend/src/index.js` connects to MongoDB Atlas and starts Express (`:5000`).
2. `ai/app/main.py` starts FastAPI (`:8000`) guarded by `x-api-key`.
3. `frontend/` starts Vite (`:3000`); `__root.tsx` wraps routes in `AuthProvider`, `DashboardSidebar`, `SiteHeader`, and `AiChatbot`.
4. `index.tsx` and `admin.tsx` poll `/api/monitoring/live` every 15s; `market.tsx` and `sell.tsx` call `/api/prices/compare`, `/api/weather/latest`, and `/api/requirements` via `useLiveMarketData.ts`.

---

## 15–17. Data Science Lifecycle, Models & Pipeline Audit
| Capability | Audit Classification | Verified Evidence |
|---|---|---|
| Data collection (`open-meteo.com`) | **Implemented & verified** | `backend/src/jobs/liveSyncJob.js` (`30` live rows synced) |
| Data collection (`data.gov.in`) | **Partially implemented** | `syncDataGovPrices()` written; awaits `DATA_GOV_API_KEY` |
| Data cleaning & weather merge | **Implemented & verified** | `ai/training/clean_and_merge.py` (`test_cleaning.py`) |
| Exploratory Data Analysis (EDA) | **Partially implemented** | `ai/notebooks/01_eda_and_cleaning.ipynb` (runs on `DEMO` CSV) |
| Feature engineering (lags, rolling, rain) | **Implemented & verified** | `ai/training/train_price_models.py` (`test_training.py`) |
| Statistical analysis ($r$, slope, $R^2$, CV%) | **Implemented & verified** | `ai/app/routers/datascience.py` (`test_datascience.py`) |
| Random Forest & Gradient Boosting Quantile | **Implemented & verified (DEMO)** | `train_price_models.py` → `price_metrics.json` (needs multi-year CSV) |
| ARIMA / SARIMA / Prophet / XGBoost / LightGBM / LSTM | **Not present** | Listed in docs/requirements; not yet coded in `ai/training/` |
| SHAP explainability (`shap` library) | **Not present** | `analytics.tsx` shows static SHAP-style driver weights; real `shap.TreeExplainer` pending |
| Anomaly detection (`IsolationForest`) | **Implemented & verified** | `ai/app/routers/forecast.py` (`/shock`) & `agrimarket_agents.py` |
| Supply-demand signals (`1.2` / `0.8`) | **Implemented & verified** | `backend/src/utils/formulas.js`, `frontend/src/lib/decisions.ts` |
| Optimization (buyer rank & store-or-sell) | **Implemented & verified** | `calcMatchScore`, `calcStoreGain`, `calcProfitOption` |
| CNN Leaf (`YOLOv8n` / `MobileNetV3` / `EfficientNetB0`) | **Partially implemented** | API uses color-heuristic baseline; Colab notebooks ready; no trained `.pt`/`.h5` weights yet |
| Soil OCR (`Tesseract`) | **Present as template** | `ai/app/routers/health.py` returns unconfirmed empty template (`pytesseract` not installed) |
| Data drift detection | **Not present** | Planned for post-deployment monitoring |

---

## 18–21. Setup, Environment Variables, Local Run & Deployment
- **Environment Variable Names Only** (values kept in local `.env`, excluded via `.gitignore`):
  - Backend: `PORT`, `NODE_ENV`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `ML_SERVICE_URL`, `ML_API_KEY`, `ADMIN_PHONE`, `ADMIN_PASSWORD`, `DATA_GOV_API_KEY`
  - AI: `PORT`, `ML_API_KEY`
  - Frontend: `VITE_API_URL`
- **Local Run**:
  - `cd ai && python -m uvicorn app.main:app --port 8000`
  - `cd backend && npm start`
  - `cd frontend && npx vite dev --port 3000`
- **Deployment**: [render.yaml](render.yaml) + [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## 22–23. Testing & Security Implementation
- **Verified Test Suites**:
  - `ai/` (`python -m pytest`): **`16 passed, 0 failed`**
  - `backend/` (`npm test`): **3 suites, `18 passed, 0 failed`**; `npm audit --omit=dev`: **`0 vulnerabilities`**
  - `frontend/` (`tsc --noEmit`, `eslint .`, `vitest run`): **6 files, `17 passed, 0 failed`**
- **Security Controls**: `bcrypt` cost 12, `HS256` 1h JWT in memory, `helmet`, CORS, `mongoose.set('sanitizeFilter', true)`, Zod schemas, rate limits, `AuditLog`, DPDP account deletion (`DELETE /api/auth/me`).

## 24–28. Status, Remaining Work, Research Contribution & Limitations
See [docs/PROJECT_COMPLETION_AUDIT.md](docs/PROJECT_COMPLETION_AUDIT.md) and [docs/REQUIREMENTS_TRACEABILITY.md](docs/REQUIREMENTS_TRACEABILITY.md) for the exact completion metrics, top 10 priorities, and known limitations.
