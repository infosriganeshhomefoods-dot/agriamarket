# Updated Data Quality Report (Phase 5A)

- **Weather (`ai/data/interim/weather_ap_5yr.csv`)**: **`14,768` rows** (`0` missing dates, `0` duplicates, `0` nulls, `0` invalid temps/rain).
- **Weather Features (`ai/data/processed/weather_features_5yr.csv`)**: **`14,768` rows × `34` columns** (`14,656` non-null after 14-day lag warmup).
- **Official Mandi Prices**: **`0` rows** (validation & cleaning suite in `ai/preprocessing/` verified via `test_preprocessing.py`, awaiting official input).
- **`DEMO` Prices**: **`20` rows** (isolated from official metrics and training).
