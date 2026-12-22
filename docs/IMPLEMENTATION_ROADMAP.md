# Prioritized Implementation Roadmap — AgriMarket Intelligence AI 2.0

## Execution Order & Prerequisites

1. **Phase 1 — Project Audit & Source Discovery** (**DONE**)
   - Outputs: `PROJECT_TECHNICAL_AUDIT.md`, `EXISTING_FEATURE_TRACEABILITY.md`, `IMPLEMENTATION_ROADMAP.md`, `FIVE_YEAR_DATA_ACQUISITION_PLAN.md`, `AP_MANDI_COVERAGE_REPORT.md`.
   - Blocker discovered: `DATA_GOV_API_KEY` not set in `backend/.env`; `0` official 5-year price rows imported.

2. **Phase 2 — Official Historical Data Acquisition Framework (`ai/ingestion/` & `ai/data/`)** (**DONE — `538c45b`**)
   - Built all 6 ingestion modules; imported `14,768` 5-year Open-Meteo weather observations across 8 AP districts (`2021-12-01` → `2026-12-20`).
   - Blocker: `DATA_GOV_API_KEY` unavailable and `0` AGMARKNET CSVs.

3. **Phase 3 — Data Quality Engineering, Validation & Readiness (`ai/preprocessing/`)** (**DONE**)
   - Built `clean_prices.py`, `validate_prices.py`, `normalize_crops.py`, `normalize_mandis.py`, `detect_duplicates.py`, `missing_date_analysis.py`.
   - Verified `14,768` weather rows (`0` missing, `0` duplicates) and tested price validation/separation rules (`test_preprocessing.py`).
   - Generated `WEATHER_DATA_QUALITY_REPORT.md`, `FIVE_YEAR_HISTORICAL_COVERAGE_REPORT.md`, `AP_MANDI_COVERAGE_REPORT.md`, `DATA_QUALITY_REPORT.md`.

4. **Phase 4 — Official Price Ingestion & Advanced EDA / Feature Engineering** (**BLOCKED ON OFFICIAL PRICE DATA**)
   - Prerequisite: Provide `DATA_GOV_API_KEY` or official AGMARKNET CSVs in `ai/data/raw/agmarknet/`.

5. **Phase 6–8 — Weather Alignment, Advanced EDA & Leak-Free Features (`ai/eda/`, `ai/features/`)**
   - Align weather by district/date; compute `1, 3, 7, 14, 30`-day lags & rolling stats strictly at prediction cutoff.

6. **Phase 9–10 — Forecasting (1d, 7d, 30d), Evaluation & Real SHAP (`ai/training/`, `ai/explainability/`)**
   - Install `statsmodels`, `xgboost`, `lightgbm`, `shap`; benchmark against `Naive` / `Seasonal Naive` via chronological walk-forward validation; persist winning `.joblib` artifacts; generate real `shap.TreeExplainer` outputs.

7. **Phase 11–15 — Backend Registry, Full Frontend Wiring, Security & Final Docs**
   - Add `DEMO` exclusion & `/api/ai/*` auth/rate-limits; wire `market.tsx`, `sell.tsx`, `analytics.tsx`, `health.tsx`, `storage.tsx`, `insurance.tsx` to live APIs with explicit `LIVE / LATEST OFFICIAL / HISTORICAL / PREDICTED / DEMO / UNAVAILABLE` badges; run full automated tests & audits.
