# AgriMarket Intelligence AI 2.0

**AI-Powered Crop Price Prediction, Direct Selling, Data Science Analytics, and Crop Health Support for Smart Farming**  
*Bilingual (తెలుగు & English + हिन्दी AI Assistant) · MERN Stack + Python FastAPI AI + Power BI Analytics*

---

## 1. Problem Statement & Mission
Small and marginal farmers often sell produce without visibility into short-term mandi price swings, arrival surges, post-harvest spoilage, or hidden intermediary commissions. **AgriMarket Intelligence AI 2.0** unifies:
1. **7-Day Price Forecasting & Uncertainty Bands** (never presented as guaranteed prices)
2. **Supply-Demand & Shock Detection** (Isolation Forest + Supply Index `> 1.2` / `< 0.8`)
3. **Direct Farmer-to-Industry Marketplace** (Admin-verified buyers, hidden phone until offer acceptance, net-profit comparison)
4. **AI Crop Health & Soil Intelligence** (YOLOv8n + MobileNetV3-Large / EfficientNetB0 Colab training + Soil Health Card confirmation)
5. **Preservation, Nearby Storage & PMFBY Insurance Preparation** (draft-only with official `pmfby.gov.in` redirect)
6. **Senior Power BI & Data Science Visualizations** (Star Schema, Power Query M, DAX measures, statistical correlation & walk-forward benchmarks)

---

## 2. Project Architecture & Folder Structure

```text
project/
├── frontend/                 # React 19 + TypeScript + Vite + Tailwind CSS + TanStack Router
│   ├── src/routes/           # /, /ai-agents, /analytics, /market, /sell, /health, /storage, /insurance, /buyer, /admin, /login, /register, /settings
│   ├── src/components/site/  # DashboardSidebar, SiteHeader, AiChatbot (te/en/hi), Charts, Controls
│   └── src/lib/              # auth.tsx (in-memory JWT), decisions.ts, i18n.tsx, speech.ts, useLiveMarketData.ts
├── backend/                  # Node.js + Express + Mongoose (MongoDB Atlas)
│   ├── src/models/           # 18 schemas (User, Buyer, Price, Weather, Forecast, Listing, Requirement, Offer, Storage, Guidance, CropRule, SoilReport, Diagnosis, InsuranceDraft, Device, Reading, Report, AuditLog)
│   ├── src/routes/           # auth, prices, marketplace, storage, healthCheck, insurance, iot, admin, adminImport, aiAgents, health (/monitoring/live)
│   ├── src/jobs/             # liveSyncJob.js (Open-Meteo live weather + data.gov.in AGMARKNET API)
│   └── tests/                # Jest + Supertest + mongodb-memory-server (18 acceptance tests)
├── ai/                       # Python FastAPI ML, DL, Statistical & Multi-Agent Service
│   ├── app/agents/           # agrimarket_agents.py (5-Agent Orchestrator)
│   ├── app/routers/          # /forecast, /shock, /leaf, /soil/ocr, /analyse, /agents/*, /chat, /ds/analyze
│   ├── app/models_dl.py      # YOLOv8n lesion proposal + MobileNetV3-Large screening (0.65 threshold)
│   ├── training/             # clean_and_merge.py, train_price_models.py (walk-forward evaluation)
│   ├── notebooks/            # 01_eda_and_cleaning.ipynb, 02_leaf_efficientnet_colab.ipynb, 03_yolov8_and_mobilenet_colab.ipynb
│   └── tests/                # pytest suite (16 tests)
├── powerbi/                  # Star Schema, Power Query M (powerquery_transform.m), DAX (measures.dax), Sample CSV
├── data/                     # data/raw/ (agmarknet_demo.csv, weather_demo.csv) & data/clean/merged_prices.csv
├── iot/esp32_node/           # Optional hardware-ready ESP32 Arduino sketch (deferred in software-only scope)
├── docs/                     # COVERAGE.md, API.md, DEPLOYMENT.md, USER_MANUAL.md, DEMO_AND_VIVA.md
├── package.json              # Root scripts
└── render.yaml               # Render Blueprint (backend + ai + frontend)
```

---

## 3. Data Categories & Honest Implementation Status

| Data / Module | Category | Current Status |
|---|---|---|
| District Weather (`Guntur`, `Annamayya`, `Kurnool`, `Nellore`, `Nizamabad`) | **LIVE** (`open-meteo.com`) | Synced live into MongoDB Atlas (`30` records) via `liveSyncJob.js` |
| Mandi Prices & Arrivals | **DEMO / OFFICIAL API READY** | `20` cleaned `DEMO` rows seeded in Atlas; live `data.gov.in` sync activates when `DATA_GOV_API_KEY` is added in `backend/.env` |
| Price Forecasting (`Naive`, `RF`, `Quantile GB`) | **PREDICTED** | Walk-forward baseline metrics measured in `ai/models/price_metrics.json`; multi-year AGMARKNET CSV ready to train |
| Leaf Disease (`YOLOv8n` + `MobileNetV3` + `EfficientNetB0`) | **SCREENING / COLAB READY** | API & Colab GPU notebooks ready; production weights require PlantVillage/field dataset training |
| Marketplace, Auth, Storage, Insurance, Admin, Audit | **IMPLEMENTED** | Full Express + MongoDB Atlas CRUD, role/ownership guards, `bcrypt` cost 12, in-memory `HS256` JWT |

---

## 4. Setup & Running Locally

### Prerequisites
- Node.js `v22+`, Python `3.11+`, MongoDB Atlas URI

### 1. Environment Files (Never commit `.env`)
- Copy `backend/.env.example` → `backend/.env` (set `MONGODB_URI`, `JWT_SECRET`, `ML_API_KEY`, optional `DATA_GOV_API_KEY`).
- Copy `ai/.env.example` → `ai/.env` (set `ML_API_KEY`).
- Copy `frontend/.env.example` → `frontend/.env` (`VITE_API_URL=http://localhost:5000/api`).

### 2. Start All 3 Services
```bash
# Terminal 1 — AI Service (http://127.0.0.1:8000)
cd ai && pip install -r requirements.txt && python -m uvicorn app.main:app --port 8000

# Terminal 2 — Backend API (http://localhost:5000)
cd backend && npm install && npm run seed && node src/scripts/seedPrices.js && npm start

# Terminal 3 — Frontend (http://localhost:3000)
cd frontend && npx vite dev --port 3000
```

---

## 5. Automated Testing & Security Verification
- **AI Service (`ai/`)**: `cd ai && python -m pytest`
- **Backend (`backend/`)**: `cd backend && npm test` (Jest + Supertest + `mongodb-memory-server`) & `npm audit --omit=dev` (`0` vulnerabilities)
- **Frontend (`frontend/`)**: `cd frontend && npx tsc --noEmit && npx eslint . && npx vitest run`

---

## 6. Deployment (Render + Netlify)
- Push to GitHub and deploy [render.yaml](render.yaml) via **Render → New → Blueprint** (`agrimarket-backend`, `agrimarket-ai`, `agrimarket-frontend`).
- See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), [docs/API.md](docs/API.md), and [docs/COVERAGE.md](docs/COVERAGE.md).
