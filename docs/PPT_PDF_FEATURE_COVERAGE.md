# PPT & Complete Project Report Feature Coverage Matrix

**Project:** AgriMarket Intelligence AI 2.0 (Software-Only Scope)  
**References Audited:**  
- `AgriMarket_AI_CivicSense_Format1111.pptx` (16 slides)  
- `AgriMarket_Intelligence_AI_Complete_Project_Report.pdf` (38 pages / 29 chapters)

---

## Feature Traceability Table

| Feature (PPT / PDF) | Status | Verified Implementation Evidence |
| :--- | :--- | :--- |
| **1. 7-Day Price Forecasting + Uncertainty Range** | **Implemented & Benchmarked** | `ai/training/train_5yr_benchmark.py` (Naive, ARIMA, RandomForest, XGBoost, LightGBM Quantile 10/50/90), `ai/training/train_dl.py` (NHITS, PatchTST, TFT), `backend/src/routes/dlForecast.js`, `frontend/src/components/site/DlForecast.tsx` |
| **2. Price-Shock Alerts + SHAP Explanations** | **Implemented** | `IsolationForest` + `shap.TreeExplainer` in `ai/training/train_5yr_benchmark.py`, `powerbi/data/FactPriceShocks.csv`, `ai/app/routers/forecast.py` |
| **3. Demand & Supply Analytics** | **Implemented** | `frontend/src/lib/decisions.ts`, `frontend/src/routes/analytics.tsx`, `powerbi/measures.dax` |
| **4. Multi-State Live & 5-Yr Historical Mandi Dashboard** | **Implemented** | `backend/src/routes/mandi.js`, `backend/src/jobs/indiaMandiSyncJob.js`, `frontend/src/components/site/LiveMandiBoard.tsx` (AP + Telangana, 5 crops) |
| **5. Direct Farmer-to-Industry Marketplace + Verification** | **Implemented** | `backend/src/routes/marketplace.js`, `backend/src/routes/admin.js`, `frontend/src/routes/sell.tsx`, `frontend/src/routes/buyer.tsx`, `frontend/src/routes/admin.tsx` |
| **6. Net Profit Comparison (Direct vs Intermediary)** | **Implemented** | `frontend/src/lib/decisions.ts` (`netIncome`), `backend/src/routes/marketplace.js`, `frontend/src/routes/sell.tsx`, `powerbi/measures.dax` |
| **7. Preservation & Nearby Storage (`2dsphere`)** | **Implemented** | `backend/src/models/Storage.js` (`2dsphere`), `backend/src/routes/storage.js`, `frontend/src/routes/storage.tsx`, `powerbi/data/DimCrop.csv` |
| **8. Leaf Disease Screening (CNN)** | **Implemented** | `ai/app/models_dl.py`, `ai/app/routers/health.py`, `backend/src/routes/healthCheck.js`, `frontend/src/routes/health.tsx` |
| **9. Soil Report OCR + Rule Engine + Re-test Warning** | **Implemented** | `backend/src/models/SoilReport.js`, `ai/app/routers/health.py`, `frontend/src/routes/health.tsx` |
| **10. Crop Insurance Assistance (PMFBY Prepare & Redirect)** | **Implemented** | `backend/src/routes/insurance.js`, `frontend/src/routes/insurance.tsx` |
| **11. Telugu & English Bilingual + Voice Support** | **Implemented** | `frontend/src/lib/strings.ts`, `frontend/src/lib/i18n.tsx`, `frontend/src/lib/speech.ts`, `frontend/src/components/site/AiChatbot.tsx` |
| **12. Senior Pro-Level Power BI Analytics** | **Implemented** | `powerbi/data/` (Star Schema: `DimDate`, `DimCrop`, `DimMarket`, `FactMarketPrices`, `FactForecastMetrics`, `FactPriceShocks`), `powerbi/measures.dax`, `powerbi/powerquery_transform.m`, `powerbi/agrimarket_theme.json`, `powerbi/README.md` |
| **13. Cybersecurity & Privacy Controls** | **Implemented** | `helmet`, `cors`, `express-rate-limit`, `bcrypt`, `jsonwebtoken`, `zod`, `mongoose.set('sanitizeFilter', true)`, `AuditLog`, consent timestamp |
| **14. Optional IoT Sensor Endpoint** | **Software Endpoint Ready** | `backend/src/routes/iot.js`, `backend/src/models/Reading.js` (hardware outside current software-only scope) |
