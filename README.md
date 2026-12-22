# AgriMarket Intelligence AI

Bilingual (Telugu & English) smart-agriculture platform for 7-day crop price forecasting, direct farmer-to-industry selling, profit comparison, preservation/storage guidance, leaf & soil health screening, PMFBY crop insurance preparation, and optional ESP32 IoT field monitoring.

## Structure
- `client/` — React + Vite + React Router + Recharts + i18next
- `server/` — Node.js + Express + Mongoose + Zod + JWT
- `ml-service/` — Python + FastAPI + scikit-learn + XGBoost + LightGBM + SHAP + Tesseract
- `iot/esp32_node/` — ESP32 Arduino sketch & `DEMO` simulator
- `data/` — Raw and cleaned datasets (not committed to Git)
- `docs/` — Complete documentation & [COVERAGE.md](docs/COVERAGE.md)

## Local Setup
1. **Server**: `cd server && cp .env.example .env && npm install && npm run dev` (seed admin: `npm run seed:admin`).
2. **ML Service**: `cd ml-service && cp .env.example .env && .venv\Scripts\activate && uvicorn app.main:app --reload --port 8000`.
3. **Client**: `cd client && cp .env.example .env && npm install && npm run dev`.

## Handover Status (Complete, Incomplete & Demo-Only)
- **Complete**: Auth/RBAC & 18 Mongoose models, data cleaning/weather merge/EDA notebook, ML forecasting/shock/SHAP pipeline, Leaf API & Colab training notebook, Soil OCR/rules & admin rules, Marketplace/buyer verification/matching/offers/profit calculator, Preservation/storage `2dsphere`/store-or-sell, PMFBY insurance preparation + Telugu/English Web Speech voice, IoT device/readings API + ESP32 sketch, Admin monitoring/audit, CI/Netlify/Render configs, and all automated unit/API/UI tests.
- **Incomplete (Requires External Data/Deployment/Field Work)**: Training production `.joblib` and `leaf.keras` models on full real AGMARKNET & field-photo datasets; live OWASP ZAP scan, Atlas backup/restore drill, 4G latency benchmark, and 5-farmer live Telugu usability testing.
- **Demo-Only**: Synthetic `DEMO` price fixtures used in automated tests; `iot/esp32_node/simulator.js` for testing IoT readings without physical ESP32 hardware.

## Documentation Index
- [API Reference](docs/API.md) | [Deployment Guide](docs/DEPLOYMENT.md) | [Security & Testing](docs/SECURITY_AND_TESTING.md)
- [User Manual (EN)](docs/USER_MANUAL_EN.md) | [User Manual (TE)](docs/USER_MANUAL_TE.md)
- [Architecture](docs/architecture.md) | [Model Cards](docs/MODEL_CARDS.md) | [Demo & Viva](docs/demo_and_viva.md)
- [Coverage Tracker](docs/COVERAGE.md)
