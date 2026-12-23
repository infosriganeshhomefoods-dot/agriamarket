# Deep Learning Environment Audit (Phase 1)

**Date:** `2026-12-23`  
**OS:** Windows 11  
**System RAM:** `15.82 GB`  
**Python:** `Python 3.13.8` (`C:\Python313\python.exe`)  
**Dedicated Research Venv (`ai/.venv`):** **Not created yet** (`False`)

---

## 1. Existing Architecture Summary

- **Frontend (`frontend/`):** React 19 + Vite + TypeScript + TanStack Router (`0` TS/ESLint errors, `17/17` Vitest tests).
- **Backend (`backend/`):** Node.js + Express + Mongoose (`5` Jest suites, `24/24` tests).
- **Database (`MongoDB Atlas`):** `agrimarket` database (`18` collections, `167,436` `prices` documents, `30` `weathers` documents).
- **AI Service (`ai/`):** FastAPI + Pandas + Scikit-learn + XGBoost + LightGBM + Statsmodels + SHAP (`25/25` pytest tests).
- **Power BI (`powerbi/`):** 14-table Star Schema + `.pbip` 10-page project.

---

## 2. Installed vs Missing Research Libraries (Global Python 3.13.8)

| Library | Status | Notes |
| :--- | :--- | :--- |
| `torch` | `2.12.1+cpu` | **CPU-only wheel** (`cuda_available: False`) — must install CUDA wheel in `ai/.venv` |
| `torch_geometric`, `polars`, `pyarrow`, `sklearn`, `xgboost`, `lightgbm`, `shap`, `plotly`, `pymongo`, `fastapi` | `OK` | Present in global Python 3.13 |
| `lightning`, `pytorch_lightning`, `pytorch_forecasting`, `neuralforecast`, `optuna`, `mlflow`, `pandera` | `MISSING` | To be installed in isolated `ai/.venv` in Phase 2 |
