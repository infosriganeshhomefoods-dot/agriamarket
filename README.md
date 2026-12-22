# AgriMarket Intelligence AI

Bilingual (**Telugu & English**) MERN + Machine Learning + Power BI Data Analytics + IoT platform for crop price forecasting, direct farmer-to-industry selling, post-harvest preservation, crop health screening, and PMFBY insurance preparation.

## Project Folder Structure

```
project/
├── agriamarket/              # Frontend (React, TypeScript, Vite, Tailwind, TanStack Router)
│   ├── src/routes/           # /, /market, /sell, /health, /storage, /insurance, /analytics, /buyer, /admin, /login, /register, /settings
│   ├── src/lib/              # auth.tsx (in-memory JWT), decisions.ts, i18n.ts, speech.ts
│   └── docs/POWERBI_GUIDE.md
├── server/                   # Backend (Node.js, Express, Mongoose, MongoDB Atlas, JWT, bcrypt, Zod, Helmet)
│   ├── src/models/           # 18 Mongoose schemas (User, Buyer, Price, Forecast, Listing, Offer, Storage, Guidance, CropRule, SoilReport, Diagnosis, InsuranceDraft, Device, Reading, Report, AuditLog, Weather, Requirement)
│   ├── src/routes/           # auth, prices, marketplace, storage, healthCheck, insurance, iot, admin
│   ├── src/middleware/       # JWT auth, role/ownership checks, rate limits, error handler
│   └── tests/                # Jest + Supertest + mongodb-memory-server acceptance tests
├── ml-service/               # Machine Learning & OCR (Python, FastAPI, scikit-learn, pandas, Pillow)
│   ├── app/routers/          # /forecast, /shock (Isolation Forest), /leaf, /soil/ocr, /analyse
│   └── tests/                # pytest test suite
├── powerbi/                  # Data Analytics & Microsoft Power BI
│   ├── agrimarket_powerbi_sample.csv
│   ├── measures.dax
│   └── README.md
├── iot/esp32_node/           # ESP32 Arduino sketch (moisture, temp, humidity, optional pH)
└── render.yaml               # Render deployment blueprint (server + ml-service)
```

## Local Development

1. **Frontend (`agriamarket/`)** — `http://localhost:3000`
   ```bash
   cd agriamarket
   npx vite dev --port 3000
   ```
2. **Backend (`server/`)** — `http://localhost:5000`
   ```bash
   cd server
   cp .env.example .env   # add MONGODB_URI & secrets
   npm run seed           # creates initial admin user
   npm start
   ```
3. **ML Service (`ml-service/`)** — `http://127.0.0.1:8000`
   ```bash
   cd ml-service
   python -m uvicorn app.main:app --port 8000
   ```

## Verification Commands
- Frontend: `cd agriamarket && npx tsc --noEmit && npx eslint . && npx vitest run`
- Backend: `cd server && npm test`
- ML Service: `cd ml-service && python -m pytest`
