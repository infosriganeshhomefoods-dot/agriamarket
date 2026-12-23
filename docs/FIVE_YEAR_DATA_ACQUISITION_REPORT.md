# Five-Year Data Acquisition Report (2021–2026)

**Project:** AgriMarket Intelligence AI 2.0  
**Target Period:** `2021-12-01` to `2026-12-20`  
**Target States:** Andhra Pradesh, Telangana  
**Target Crops:** Tomato, Onion, Dry Chillies, Paddy, Maize

---

## 1. Hugging Face Dataset Discovery & Download

- **Repository:** `https://huggingface.co/datasets/DHIVAKARNAIDUSUNKARI/mandi-india-daily-prices-2001-2026`
- **Downloaded Files (`ai/data/raw/hf_mandi/`):**
  - `mandi_daily_2021.parquet` (`42,202,301` bytes, `3,827,438` raw rows)
  - `mandi_daily_2022.parquet` (`49,824,082` bytes, `4,476,887` raw rows)
  - `mandi_daily_2023.parquet` (`49,297,458` bytes, `4,415,064` raw rows)
  - `mandi_daily_2024.parquet` (`69,018,866` bytes, `5,527,169` raw rows)
  - `mandi_daily_2025.parquet` (`71,858,358` bytes, `5,827,604` raw rows)
  - `mandi_daily_2026.parquet` (`6,551,916` bytes, `582,310` raw rows)
- **Total Raw Rows Scanned:** `24,656,472`
- **Filtered & Validated Output (`ai/data/processed/hf_ap_ts_5yr_2021_2026.parquet`):** `165,891` rows (`COMMUNITY_HISTORICAL`)

---

## 2. Year-Wise Filtering Summary

| Year | Raw Rows | AP + TG Rows | Target Crop Rows | In-Window (`2021-12-01` to `2026-12-20`) | Invalid Prices Rejected | Valid Clean Rows |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2021 | 3,827,438 | 66,589 | 21,197 | 3,092 | 14 | 3,078 |
| 2022 | 4,476,887 | 171,020 | 50,635 | 50,635 | 204 | 50,431 |
| 2023 | 4,415,064 | 170,777 | 49,747 | 49,747 | 144 | 49,603 |
| 2024 | 5,527,169 | 130,131 | 35,600 | 35,600 | 60 | 35,540 |
| 2025 | 5,827,604 | 103,297 | 25,464 | 25,464 | 11 | 25,453 |
| 2026 | 582,310 | 8,560 | 1,786 | 1,786 | 0 | 1,786 |
| **Total** | **24,656,472** | **650,374** | **184,429** | **166,324** | **433** | **165,891** |

---

## 3. Observed Coverage Gap (2026)

- The Hugging Face `mandi_daily_2026.parquet` archive stops at **`2026-04-20`**.
- Dates from `2026-04-21` to `2026-12-20` are **not** present in the Hugging Face archive. Recent dates (`2026-12-22`, `2026-12-23`) are covered separately by `OFFICIAL_CSV` (`161` records) and `SECONDARY_API` (`32` records via `api.dharun.dev`).

---

## 4. Weather Data Coverage (2021-12-01 to 2026-12-20)

- **Andhra Pradesh (`ai/data/interim/weather_ap_5yr.csv`):** `14,768` daily Open-Meteo records across `8` districts (`2021-12-01` to `2026-12-20`).
- **Telangana (`ai/data/interim/weather_ts_5yr.csv`):** `14,768` daily Open-Meteo records across `8` districts (`Hyderabad`, `Warangal`, `Karimnagar`, `Khammam`, `Nizamabad`, `Nalgonda`, `Mahabubnagar`, `Adilabad`; `2021-12-01` to `2026-12-20`).
- **Live Vijayawada Forecast (`GET /api/weather/forecast`):** Integrated from `https://meteotrend.com/forecast/in/vijayawada/`.
