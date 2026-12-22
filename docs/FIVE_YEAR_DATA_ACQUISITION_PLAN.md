# Five-Year Data Acquisition Plan (2021–2026) — Phase 1 Source Discovery

**Target Window**: Rolling 5 years (`2021-12-01` to `2026-12-20`) · **Geography**: Andhra Pradesh (all available mandis) · **Crops**: Tomato, Onion, Dry Chilli, Paddy, Maize · **Scope**: Software-only (no IoT/hardware).

---

## 1. Live Source Availability Probe (Observed `2026-12-22`)

| Source | Endpoint / Portal | Auth Required | Probe Status | Observed Coverage / Schema Notes |
|---|---|---|---|---|
| **Open-Meteo Historical Archive** | `https://archive-api.open-meteo.com/v1/archive` | None | **HTTP 200 (Verified)** | **1,846 daily rows** (`2021-12-01` → `2026-12-20`) for Guntur (`temperature_2m_max`, `temperature_2m_min`, `precipitation_sum`). Stored in `Weather` only. |
| **data.gov.in Current Daily Mandi API** | `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070` | `DATA_GOV_API_KEY` | **Blocked (Key missing)** | `DATA_GOV_API_KEY_PRESENT: false` in `backend/.env`. Note: this resource holds recent/current daily prices, **not** a guaranteed 5-year archive; lacks `arrivals` quantity in standard schema. |
| **data.gov.in Variety-Wise Historical Resource** | `https://data.gov.in/resource/variety-wise-daily-market-prices-data-commodity` | `DATA_GOV_API_KEY` / Web CSV | **Reachable (`200`)** | Primary candidate for multi-year (`2021–2026`) AP mandi `min_price`, `max_price`, `modal_price`, `variety`, `grade`, `arrival_date`. |
| **AGMARKNET Portal** | `https://agmarknet.gov.in/` | Web Export | **Reference / Official** | Official source for verifying mandi names, commodity aliases, and **arrivals quantity** (via official CSV/Excel export, never automated scraping). |
| **Secondary Research Archive** | Hugging Face `mandi-india-daily-prices-2001-2026` | Public Download | **Unverified** | Explicitly lacks `arrivals` quantity; must be cross-checked against official AGMARKNET records before any production use. |

---

## 2. API & Download Feasibility Assessment
1. **Weather (5 Years Ready Today)**: Open-Meteo Archive API supports batch daily downloads for all AP district coordinates without an API key and within free rate limits.
2. **Mandi Prices (Requires User Action)**:
   - **Option A (Automated API)**: Register a free key on `data.gov.in`, set `DATA_GOV_API_KEY` in `backend/.env`, and test pagination against the variety-wise resource (`35985678-0d79-46b4-9ed6-6f13308a1d24`) + current daily resource (`9ef84268-d588-465a-a308-a864a43d0070`).
   - **Option B (Official Bulk Export)**: Download AP state CSVs (`2021–2026`) for Tomato, Onion, Dry Chilli, Paddy, and Maize directly from `agmarknet.gov.in` / `data.gov.in` into `ai/data/raw/` (this also provides genuine `arrivals` where reported).

---

## 3. Exact Phase-by-Phase Implementation Plan (Waiting for Review)
1. **Phase 1 (Current)**: Complete source discovery & coverage baseline (done — no code modified).
2. **Phase 2 (Ingestion & Immutable Raw Storage)**: Build `ai/ingestion/historical_import.py` & `agmarknet_client.py` with retry, pagination, checkpointing, and raw JSON/CSV preservation; separate `DEMO` from verified `OFFICIAL` records.
3. **Phase 3 (Cleaning & Quality Audit)**: Implement `ai/preprocessing/clean_prices.py`, missing-date reporting (no blind interpolation), unit normalization (`₹/quintal`), and `docs/DATA_QUALITY_REPORT.md`.
4. **Phase 4 (EDA & Time-Safe Features)**: Build `ai/eda/` & `ai/features/price_features.py` (lags `1, 3, 7, 14, 30`, rolling stats, weather lags) with strict cutoff enforcement.
5. **Phase 5 (Models, Evaluation & SHAP)**: Benchmark `Naive`, `Seasonal Naive`, `ARIMA/SARIMA`, `Random Forest`, `XGBoost`, `LightGBM Quantile`, and `LSTM` via rolling-origin walk-forward validation + real `shap.TreeExplainer`; persist best model per crop/mandi only if it beats Naive.
6. **Phase 6 (Full App Integration & Drift Monitoring)**: Wire `market.tsx`, `sell.tsx`, `analytics.tsx`, `health.tsx`, `storage.tsx`, and `insurance.tsx` to live APIs + model registry + drift checks.
