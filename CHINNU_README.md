# CHINNU README — AgriMarket Intelligence AI 2.0 (From Scratch to Production)

**Complete End-to-End Engineering, Data Science, AI, Power BI & Deployment Guide**  
*Bilingual (తెలుగు & English + हिन्दी AI Chatbot) · React 19 + Node.js/Express + MongoDB Atlas + Python FastAPI + Power BI*

---

## 1. Prerequisites
- **Node.js** `v22+` (`node -v`)
- **Python** `3.11+` (`python --version`)
- **MongoDB Atlas** cluster URI
- **Git** & GitHub account (for Render + Netlify deployment)

---

## 2. Project Structure (Monorepo)
```text
project/
├── frontend/                  # React 19 + TypeScript + Vite + Tailwind CSS + TanStack Router
│   ├── src/routes/            # /, /ai-agents, /analytics, /market, /sell, /health, /storage, /insurance, /buyer, /admin, /login, /register, /settings
│   ├── src/components/site/   # DashboardSidebar, SiteHeader, AiChatbot (te/en/hi), Charts, Controls
│   ├── src/lib/               # auth.tsx (in-memory JWT), decisions.ts, i18n.tsx, speech.ts, useLiveMarketData.ts
│   └── src/styles.css         # Tailwind + Glassmorphism (.glass-card) + Animations (.animate-fade-up)
├── backend/                   # Node.js + Express + Mongoose (MongoDB Atlas)
│   ├── src/models/            # 18 Mongoose schemas (User, Buyer, Price, Weather, Forecast, Listing, Requirement, Offer, Storage, Guidance, CropRule, SoilReport, Diagnosis, InsuranceDraft, Device, Reading, Report, AuditLog)
│   ├── src/routes/            # auth, prices, marketplace, storage, healthCheck, insurance, iot, admin, adminImport, aiAgents, health (/monitoring/live)
│   ├── src/jobs/              # liveSyncJob.js (Open-Meteo live weather + data.gov.in AGMARKNET API)
│   ├── src/scripts/           # seedAdmin.js, seedPrices.js
│   └── tests/                 # Jest + Supertest + mongodb-memory-server (18 acceptance tests)
├── ai/                        # Python FastAPI ML, DL, Statistical & Multi-Agent Service
│   ├── app/agents/            # agrimarket_agents.py (5-Agent Orchestrator)
│   ├── app/routers/           # forecast.py, health.py, agents.py, chatbot.py, datascience.py
│   ├── app/models_dl.py       # YOLOv8n lesion proposal + MobileNetV3-Large screening (0.65 threshold)
│   ├── training/              # clean_and_merge.py, train_price_models.py
│   ├── notebooks/             # 01_eda_and_cleaning.ipynb, 02_leaf_efficientnet_colab.ipynb, 03_yolov8_and_mobilenet_colab.ipynb
│   ├── models/                # price_metrics.json (measured walk-forward metrics)
│   └── tests/                 # pytest suite (16 tests)
├── powerbi/                   # agrimarket_powerbi_sample.csv, powerquery_transform.m, measures.dax, README.md
├── data/                      # data/raw/ & data/clean/merged_prices.csv
├── iot/esp32_node/            # Optional hardware-ready ESP32 sketch (deferred in software-only release)
├── docs/                      # COVERAGE.md, API.md, DEPLOYMENT.md, USER_MANUAL.md, DEMO_AND_VIVA.md
├── CHINNU_README.md           # This scratch-to-end guide
├── README.md                  # Repository overview
├── package.json               # Root scripts
└── render.yaml                # Render Blueprint (backend + ai + frontend)
```

---

## 3. Scratch-to-End Setup & Installation

### Step 1: Configure Environment Files (Never Commit `.env`)
1. **Backend (`backend/.env`)** — copy `backend/.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/agrimarket?retryWrites=true&w=majority
   JWT_SECRET=your-long-random-secret
   CLIENT_ORIGIN=http://localhost:3000
   ML_SERVICE_URL=http://127.0.0.1:8000
   ML_API_KEY=your-shared-ml-api-key
   ADMIN_PHONE=9000000000
   ADMIN_PASSWORD=ChangeMe123!
   DATA_GOV_API_KEY=
   ```
2. **AI Service (`ai/.env`)** — copy `ai/.env.example` and set the same `ML_API_KEY`.
3. **Frontend (`frontend/.env`)** — copy `frontend/.env.example` (`VITE_API_URL=http://localhost:5000/api`).

### Step 2: Install Dependencies
```bash
cd backend && npm install
cd ../ai && pip install -r requirements.txt
cd ../frontend && npx -y pnpm install --config.minimum-release-age=0 --config.strict-dep-builds=false
```

### Step 3: Data Pipeline & ML Training
1. Place real AGMARKNET CSVs in `data/raw/` (or start with `agmarknet_demo.csv` & `weather_demo.csv`).
2. Clean, deduplicate, and merge weather:
   ```bash
   cd ai
   python training/clean_and_merge.py
   python training/train_price_models.py
   ```
3. For **YOLOv8n + MobileNetV3-Large / EfficientNetB0** leaf disease weights, run `ai/notebooks/03_yolov8_and_mobilenet_colab.ipynb` on Google Colab GPU with PlantVillage + field photos.

### Step 4: Seed MongoDB Atlas & Sync Live Weather
```bash
cd backend
npm run seed                     # Creates Admin user in MongoDB Atlas
node src/scripts/seedPrices.js   # Seeds cleaned price rows into MongoDB Atlas
```

### Step 5: Run All 3 Servers Locally
Open 3 terminals:
```bash
# Terminal 1 — AI Service (http://127.0.0.1:8000)
cd ai && python -m uvicorn app.main:app --port 8000

# Terminal 2 — Backend API (http://localhost:5000)
cd backend && npm start

# Terminal 3 — Frontend (http://localhost:3000)
cd frontend && npx vite dev --port 3000
```

---

## 4. End-to-End Application Modules
- **`/` (Home Dashboard)**: 15-second auto-refreshing Real-Time Monitoring strip (MongoDB counts, live `open-meteo.com` district weather, AI status) + 5-crop summary.
- **`/ai-agents`**: Visual AI Architecture Tree + 5-Agent Orchestrator (`Price Forecast`, `Shock & Feature Attribution`, `YOLOv8 + MobileNetV3 Leaf Screening`, `Soil & IoT Diagnostic`, `Buyer Match & Store-or-Sell`).
- **`/analytics`**: Senior Pro-Level Power BI visuals (14-day Price Trend, Arrivals vs Normal, Walk-Forward ML Benchmarks, SHAP-style drivers, Cross-Mandi Matrix) + 1-click Power BI CSV export (`powerbi/measures.dax`, `powerbi/powerquery_transform.m`).
- **`/market` & `/sell`**: Live MongoDB price & weather feed, 7-day forecast bands, net-income/profit calculator, and farmer listing creation.
- **`/health`**: YOLOv8 + MobileNetV3 leaf screening (`< 0.65` flagged uncertain) + Soil Health Card confirmation & 2-year re-test warning.
- **`/storage` & `/insurance`**: 5-crop preservation with Telugu/English voice read-aloud, Store-or-Sell calculator (`>7 days` warning), and PMFBY draft preparation with official `pmfby.gov.in` redirect.
- **`/buyer` & `/admin`**: Role-based buyer verification, requirements, source-backed soil rules, CSV import, live weather/AGMARKNET sync, and audit logs.
- **Floating AI Assistant**: Bottom-right **తెలుగు / English / हिन्दी** chatbot with voice input and read-aloud.

---

## 5. Verification & Security Checks
```bash
# AI Service (16 tests)
cd ai && python -m pytest

# Backend API & Security Audit (18 tests, 0 prod vulnerabilities)
cd backend && npm test && npm audit --omit=dev

# Frontend Typecheck, Lint & Tests (17 tests)
cd frontend && npx tsc --noEmit && npx eslint . && npx vitest run
```

---

## 6. GitHub, Render & Netlify Deployment
1. Push to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin master
   ```
2. **Render**: **New → Blueprint** → select `render.yaml` → set `MONGODB_URI`, `CLIENT_ORIGIN`, and optional `DATA_GOV_API_KEY`.
3. **Netlify**: Deploy `frontend/` with `VITE_API_URL=https://<your-backend>.onrender.com/api`.
