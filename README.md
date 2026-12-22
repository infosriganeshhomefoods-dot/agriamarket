# AgriMarket Intelligence AI

Bilingual (**Telugu & English**) MERN + AI + Power BI Data Analytics + IoT platform for crop price forecasting, direct farmer-to-industry selling, post-harvest preservation, crop health screening, and PMFBY insurance preparation.

## Project Folder Structure

```
project/
├── ai/                       # Python FastAPI ML & OCR Service (/forecast, /shock, /leaf, /soil/ocr, /analyse)
├── backend/                  # Node.js + Express + MongoDB Atlas API (18 models, JWT, bcrypt, Zod, Helmet)
├── frontend/                 # React + TypeScript + Vite + Tailwind CSS + TanStack Router
├── powerbi/                  # Power BI Data Analytics (CSV + DAX measures + 4-level BI guide)
├── iot/esp32_node/           # ESP32 Arduino sketch (moisture, temp, humidity, pH)
├── data/                     # Raw & cleaned AGMARKNET / weather datasets
├── docs/                     # COVERAGE.md, API.md, DEPLOYMENT.md, USER_MANUAL.md, DEMO_AND_VIVA.md
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── render.yaml               # Render blueprint (backend + ai + frontend)
```

## Quick Start

1. **Frontend (`frontend/`)** — `http://localhost:3000`: `cd frontend && npx vite dev --port 3000`
2. **Backend (`backend/`)** — `http://localhost:5000`: `cd backend && npm start`
3. **AI Service (`ai/`)** — `http://127.0.0.1:8000`: `cd ai && python -m uvicorn app.main:app --port 8000`

## Verification Commands
- Frontend: `cd frontend && npx tsc --noEmit && npx eslint . && npx vitest run`
- Backend: `cd backend && npm test`
- AI Service: `cd ai && python -m pytest`
