# CHINNU README — AgriMarket Intelligence AI 2.0

**Complete End-to-End Guide (Frontend · Backend · AI/ML/DL · Power BI · MongoDB Atlas · Render)**

---

## 1. What This Project Is
**AgriMarket Intelligence AI 2.0** is a bilingual (**తెలుగు & English** + **हिन्दी** AI Chatbot) smart-farming platform built as a 3-tier **MERN + Python FastAPI AI + Power BI** system:
- **7-Day Crop Price Forecasting & Uncertainty Ranges** (`Naive`, `Random Forest`, `Gradient Boosting Quantile`)
- **Market Shock & Explainable AI (XAI)** (`Isolation Forest` + SHAP-style feature drivers + Supply Index `> 1.2` / `< 0.8`)
- **Direct Farmer-to-Industry Marketplace** (Admin-verified buyers, phone hidden until offer acceptance, net-profit calculator)
- **AI Crop Health & Soil Diagnostics** (`YOLOv8n` lesion detection + `MobileNetV3-Large` / `EfficientNetB0` + Soil Health Card confirmation)
- **Preservation, Nearby Cold Storage & PMFBY Insurance Drafts** (Telugu/English voice read-aloud + official `pmfby.gov.in` redirect)
- **Senior Pro-Level Power BI Analytics** (`powerbi/measures.dax`, `powerquery_transform.m`, Star Schema, 1-click CSV export)

---

## 2. Folder Structure
```text
project/
├── frontend/          # React 19 + TypeScript + Vite + Tailwind CSS + TanStack Router
├── backend/           # Node.js + Express + Mongoose (MongoDB Atlas) + JWT + bcrypt + Zod
├── ai/                # Python FastAPI (5-Agent Orchestrator, /forecast, /shock, /leaf, /ds/analyze, /chat)
├── powerbi/           # Power BI sample CSV, Power Query M script, DAX measures, Star-Schema guide
├── data/              # Raw & cleaned AGMARKNET / Open-Meteo datasets
├── docs/              # COVERAGE.md, API.md, DEPLOYMENT.md, USER_MANUAL.md, DEMO_AND_VIVA.md
├── iot/esp32_node/    # Optional hardware-ready ESP32 sketch (deferred in software-only release)
├── CHINNU_README.md   # This start-to-end guide
├── README.md          # Main repository README
├── package.json       # Root workspace scripts
└── render.yaml        # Render Blueprint (backend + ai + frontend)
```

---

## 3. How to Run Locally (3 Terminals)

1. **AI Service (`http://127.0.0.1:8000`)**:
   ```bash
   cd ai
   python -m uvicorn app.main:app --port 8000
   ```
2. **Backend API (`http://localhost:5000`)** *(uses `backend/.env` with MongoDB Atlas)*:
   ```bash
   cd backend
   npm run seed
   node src/scripts/seedPrices.js
   npm start
   ```
3. **Frontend (`http://localhost:3000`)**:
   ```bash
   cd frontend
   npx vite dev --port 3000
   ```

---

## 4. Key URLs in the Web App
- `/` — Home Dashboard + 15s Real-Time Monitoring & Live Open-Meteo Weather Strip
- `/ai-agents` — Multi-Agent AI Hub, Visual Architecture Tree & Live Pipeline Runner
- `/analytics` — Power BI Executive Analytics, ML Benchmarks, SHAP Drivers & CSV Export
- `/market` — 7-Day Price Forecast, Arrivals, Shock Alerts & Live Dataset Feed
- `/sell` — Direct Buyer Matching, Profit Calculator & Live Listing Publish
- `/health` — YOLOv8 + MobileNetV3 Leaf Screening & Soil Health Card Analysis
- `/storage` — 5-Crop Preservation, Voice Read-Aloud & Store-or-Sell Calculator
- `/insurance` — PMFBY Insurance Draft Preparation (with `pmfby.gov.in` redirect)
- `/buyer` & `/admin` — Buyer Verification, Requirements, Content Rules & Live Telemetry
- Floating **AI Assistant** button (bottom-right) — **తెలుగు / English / हिन्दी** voice & text chatbot

---

## 5. Run All Tests
- **AI (`ai/`)**: `cd ai && python -m pytest` (`16 passed`)
- **Backend (`backend/`)**: `cd backend && npm test` (`18 passed`, `0` audit vulnerabilities)
- **Frontend (`frontend/`)**: `cd frontend && npx tsc --noEmit && npx eslint . && npx vitest run` (`17 passed`)

---

## 6. Deploy to GitHub + Render + Netlify
1. Push to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin master
   ```
2. In **Render**, create a **Blueprint** from `render.yaml` and set `MONGODB_URI`, `CLIENT_ORIGIN`, and optional `DATA_GOV_API_KEY`.
3. In **Netlify** (or Render Static Site), deploy `frontend/` with `VITE_API_URL=https://<your-backend>.onrender.com/api`.
