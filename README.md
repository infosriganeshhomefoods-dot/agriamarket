# AgriMarket Intelligence AI

Bilingual (Telugu & English) smart-agriculture platform for 7-day crop price forecasting, direct farmer-to-industry selling, profit comparison, preservation/storage guidance, leaf & soil health screening, and PMFBY crop insurance preparation.

## Structure
- `client/` — React + Vite + React Router + Recharts + i18next
- `server/` — Node.js + Express + Mongoose + Zod + JWT
- `ml-service/` — Python + FastAPI + scikit-learn + XGBoost + LightGBM + TensorFlow
- `iot/esp32_node/` — ESP32 Arduino sketch
- `data/` — Raw and cleaned datasets (not committed to Git)
- `docs/` — Project documentation and [COVERAGE.md](docs/COVERAGE.md)

## Quick Start (Phase 0)

### 1. Server
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 2. ML Service
```bash
cd ml-service
cp .env.example .env
.venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

### 3. Client
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
