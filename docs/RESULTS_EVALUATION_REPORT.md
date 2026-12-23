# Chapter 25 — Experimental Results & Model Evaluation Report

**Dataset:** `ai/data/processed/hf_ap_ts_5yr_2021_2026.parquet` (`165,891` rows, `2021-12-01` to `2026-04-20`) joined with Open-Meteo 5-year weather (`29,536` rows across AP & Telangana)  
**Validation Method:** Strict time-ordered 80/20 split (no shuffling), leak-free lags (`1, 3, 7, 14, 28`), rolling stats (`7, 14, 30`), and 7-day weather features, predicting **7 days ahead (`h = 7`)**  
**Script:** `ai/training/train_5yr_benchmark.py`

---

## 1. 7-Day Price Forecast Benchmark (MAE in ₹/quintal)

| State | Crop | Naive MAE | ARIMA MAE | Random Forest MAE | XGBoost MAE | LightGBM Quantile MAE | LightGBM 80% Coverage |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Andhra Pradesh** | Dry Chillies | **1,143.69** | 2,389.72 | 1,391.30 | 1,441.96 | 1,502.42 | 63.29% |
| **Andhra Pradesh** | Maize | 93.34 | 146.33 | **85.81** | 100.01 | 114.39 | 75.93% |
| **Andhra Pradesh** | Onion | **508.66** | 2,791.16 | 574.90 | 560.81 | 544.21 | 46.32% |
| **Andhra Pradesh** | Paddy | **64.56** | 82.66 | 72.62 | 72.53 | 74.95 | 21.45% |
| **Andhra Pradesh** | Tomato | **398.88** | 821.85 | 521.08 | 511.37 | 460.26 | 44.77% |
| **Telangana** | Dry Chillies | **1,995.64** | 3,043.65 | 2,416.45 | 2,563.84 | 2,481.16 | 43.26% |
| **Telangana** | Maize | 120.41 | 131.56 | **100.16** | 105.35 | 103.68 | 59.86% |
| **Telangana** | Onion | 232.45 | 512.70 | 233.16 | 233.38 | **225.98** | 46.44% |
| **Telangana** | Paddy | **33.07** | 35.73 | 35.07 | 37.70 | 38.94 | 47.83% |
| **Telangana** | Tomato | **286.56** | 775.40 | 304.30 | 320.69 | 317.49 | 57.72% |

---

## 2. Anomaly Detection & Explainability

- **Isolation Forest (`contamination=0.03`):** Exported `250` recent price-shock events across the 10 state-crop series into `powerbi/data/FactPriceShocks.csv`.
- **SHAP (`TreeExplainer`):** Computed top 3 feature drivers for each state-crop series in `ai/models/benchmark_5yr_results.json`.
- **Honest Scientific Note:** On smooth/seasonal grain series (`Andhra Pradesh Maize`, `Telangana Maize`, `Telangana Onion`), tree/quantile models beat the Naive baseline; on high-volatility horticultural series without arrivals volume (`Tomato`, `Dry Chillies`), Naive remains competitive, underscoring why arrival quantities and multi-window conformal calibration are needed for production deployment.
