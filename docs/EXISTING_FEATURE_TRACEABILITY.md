# Existing Feature Traceability (Phase 1 Audit)

| Feature | Frontend File | Backend / AI Endpoint | Classification | Explanation |
|---|---|---|---|---|
| **Authentication & Roles** | `login.tsx`, `register.tsx`, `settings.tsx` | `/api/auth/register`, `/login`, `/me` | **Fully implemented and verified** | In-memory `HS256` JWT, `bcrypt` 12, Zod, Jest verified |
| **Real-Time Telemetry Strip** | `index.tsx` | `GET /api/monitoring/live` | **Partially implemented** | Atlas counts & Open-Meteo weather live; counts include `20` `DEMO` price rows |
| **Live Mandi Prices** | `market.tsx` (`useLiveMarketData.ts`) | `GET /api/prices/compare`, `syncDataGovPrices()` | **Partially implemented** | Weather live; price sync awaits `DATA_GOV_API_KEY`; `DEMO` rows not excluded |
| **7-Day Price Forecasting** | `market.tsx` | `GET /api/prices/forecast` → `ai/POST /forecast` | **Demo/mock implementation** | Frontend charts read `fixtures.ts`; AI `/forecast` runs baseline slope only |
| **Price Anomaly Detection** | `market.tsx`, `ai-agents.tsx` | `ai/POST /shock` (`IsolationForest`) | **Partially implemented** | `IsolationForest` works in `ai/`, but frontend `/market` reads `fixtures.ts` |
| **Explainable AI (SHAP)** | `analytics.tsx`, `market.tsx` | None (`shap` not installed) | **Demo/mock implementation** | `analytics.tsx` displays static driver percentages (`86%`, `72%`, etc.) |
| **Statistical Analysis** | `analytics.tsx` | `ai/POST /ds/analyze` → `/api/ai/ds-analyze` | **Partially implemented** | `ai/` computes real slope, $R^2$, CV%, `r`; `analytics.tsx` not yet wired to it |
| **Marketplace & Profit** | `sell.tsx`, `buyer.tsx` | `backend/src/routes/marketplace.js` | **Partially implemented** | Backend APIs verified by Jest; `sell.tsx` buyer table & profit use `fixtures.ts` |
| **Buyer Verification & Admin** | `admin.tsx` | `backend/src/routes/admin.js` | **Partially implemented** | Rule save & live sync wired; pending buyer list UI missing on `admin.tsx` |
| **Crop Disease & Soil OCR** | `health.tsx` | `healthCheck.js` → `ai/routers/health.py` | **UI only** (Frontend) / **Demo** (AI) | `health.tsx` uses local state; `/leaf` uses RGB heuristics; `/soil/ocr` is a stub |
| **Storage & Preservation** | `storage.tsx` | `backend/src/routes/storage.js` | **UI only** (Frontend) | `storage.tsx` uses hardcoded `GUIDANCE` & `DEMO_FACILITIES` |
| **Crop Insurance (PMFBY)** | `insurance.tsx` | `backend/src/routes/insurance.js` | **UI only** (Frontend) | `insurance.tsx` keeps draft in React state; backend tested separately |
| **Telugu & English UI + Voice** | `shell.tsx`, `i18n.tsx`, `speech.ts`, `AiChatbot.tsx` | `ai/POST /chat` | **Partially implemented** | UI bilingual & TTS/Chatbot work; some new monitoring strings are English-only |
