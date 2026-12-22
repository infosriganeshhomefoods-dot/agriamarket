# Prioritized Implementation Roadmap — AgriMarket Intelligence AI 2.0

## Execution Order & Prerequisites

1. **Phase 1 — Project Audit & Source Discovery** (**DONE**)
   - Outputs: `PROJECT_TECHNICAL_AUDIT.md`, `EXISTING_FEATURE_TRACEABILITY.md`, `IMPLEMENTATION_ROADMAP.md`, `FIVE_YEAR_DATA_ACQUISITION_PLAN.md`, `AP_MANDI_COVERAGE_REPORT.md`.
   - Blocker discovered: `DATA_GOV_API_KEY` not set in `backend/.env`; `0` official 5-year price rows imported.

2. **Phase 2 — Official Historical Data Acquisition Framework (`ai/ingestion/` & `ai/data/`)** (**NEXT**)
   - Build `datagov_client.py`, `agmarknet_client.py`, `historical_import.py`, `weather_import.py`, `mandi_discovery.py`, `source_registry.py` with retry, pagination, checkpointing, and raw immutable storage (`OFFICIAL_API`, `OFFICIAL_CSV`, `LIVE_WEATHER`, `DEMO`).
   - Run 5-year `open-meteo.com` archive ingestion for AP districts immediately; run `data.gov.in` / AGMARKNET ingestion as soon as `DATA_GOV_API_KEY` or official CSVs are supplied.

3. **Phase 3 — AP Mandi Discovery (`docs/AP_MANDI_MASTER_REPORT.md`)**
   - Discover & normalize all AP districts and mandis from ingested official records.

4. **Phase 4–5 — Historical Cleaning & 5-Year Coverage Analytics (`ai/preprocessing/`)**
   - Build `clean_prices.py`, `validate_prices.py`, `normalize_crops.py`, `normalize_mandis.py`, `detect_duplicates.py`, `missing_date_analysis.py` (`₹/quintal`, no blind interpolation) → `DATA_QUALITY_REPORT.md`, `FIVE_YEAR_HISTORICAL_COVERAGE_REPORT.md`.

5. **Phase 6–8 — Weather Alignment, Advanced EDA & Leak-Free Features (`ai/eda/`, `ai/features/`)**
   - Align weather by district/date; compute `1, 3, 7, 14, 30`-day lags & rolling stats strictly at prediction cutoff.

6. **Phase 9–10 — Forecasting (1d, 7d, 30d), Evaluation & Real SHAP (`ai/training/`, `ai/explainability/`)**
   - Install `statsmodels`, `xgboost`, `lightgbm`, `shap`; benchmark against `Naive` / `Seasonal Naive` via chronological walk-forward validation; persist winning `.joblib` artifacts; generate real `shap.TreeExplainer` outputs.

7. **Phase 11–15 — Backend Registry, Full Frontend Wiring, Security & Final Docs**
   - Add `DEMO` exclusion & `/api/ai/*` auth/rate-limits; wire `market.tsx`, `sell.tsx`, `analytics.tsx`, `health.tsx`, `storage.tsx`, `insurance.tsx` to live APIs with explicit `LIVE / LATEST OFFICIAL / HISTORICAL / PREDICTED / DEMO / UNAVAILABLE` badges; run full automated tests & audits.
