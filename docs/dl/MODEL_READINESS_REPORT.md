# Model Readiness Report (Phase 1)

**Target States:** Andhra Pradesh, Telangana  
**Target Crops:** Tomato, Onion, Dry Chillies, Paddy, Maize  
**Horizons:** `7`, `15`, `30` days

---

## Readiness Gate Assessment

| Criterion | Status | Evidence |
| :--- | :--- | :--- |
| **5-Year Historical Market Prices** | **READY (with 2026 gap noted)** | `165,891` clean rows (`2021-12-01` to `2026-04-20`) in `ai/data/processed/hf_ap_ts_5yr_2021_2026.parquet` (`COMMUNITY_HISTORICAL`) + `167,436` total `prices` docs in MongoDB Atlas. |
| **5-Year Weather Observations** | **READY** | `14,768` AP rows (`8` districts) + `14,768` TG rows (`8` districts) for `2021-12-01` to `2026-12-20` (`LIVE_WEATHER`). |
| **Official Snapshot Only (`161` rows)** | **NOT SUFFICIENT ALONE** | Single-date `OFFICIAL_CSV` snapshot (`2026-12-22`) is preserved separately and not used as 5-year training history. |
| **Arrival Quantities** | **UNAVAILABLE (`null`)** | Neither Hugging Face nor `api.dharun.dev` supplies arrivals; models must not fabricate arrivals. |
| **GPU Training Environment (`ai/.venv`)** | **PENDING PHASE 2** | Global PyTorch is CPU-only (`2.12.1+cpu`); `ai/.venv` with CUDA wheels + `neuralforecast`/`pytorch_forecasting`/`mlflow`/`optuna` must be set up before DL training. |
| **Baseline Benchmarks** | **READY (h=7)** | `Naive`, `ARIMA`, `RandomForest`, `XGBoost`, `LightGBM_Quantile` benchmarked in `ai/models/benchmark_5yr_results.json`. |
