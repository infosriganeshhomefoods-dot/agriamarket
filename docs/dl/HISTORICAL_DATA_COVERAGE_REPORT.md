# Historical Data Coverage Report (Phase 1)

**Period:** `2021-12-01` to `2026-12-20`  
**MongoDB Atlas `prices` Total:** `167,436` documents (`DEMO` strictly excluded from training)  
**MongoDB Atlas `weathers` Total:** `30` documents (full 5-year weather in `ai/data/interim/weather_ap_5yr.csv` & `weather_ts_5yr.csv`)

---

## Market Price Coverage (`hf_ap_ts_5yr_2021_2026.parquet`, `COMMUNITY_HISTORICAL`)

- **Andhra Pradesh:** `25,583` rows, `12` districts, `69` mandis, `2021-12-01` to `2026-04-20` (`1,562` unique dates).
- **Telangana:** `140,308` rows, `14` districts, `244` mandis, `2021-12-01` to `2026-04-20` (`1,569` unique dates).
- **By Crop:** Paddy (`91,767`), Tomato (`26,649`), Maize (`22,909`), Dry Chillies (`12,309`), Onion (`12,257`).
- **2026 Archive Gap:** `2026-04-21` to `2026-12-20` is absent from Hugging Face `mandi_daily_2026.parquet`; `DENSE_END` cutoff (`2026-04-20`) must be respected during backtesting.
