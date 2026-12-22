# Updated Data Quality Report (Phase 5C)

- **Weather (`ai/data/interim/weather_ap_5yr.csv`)**: **`14,768` rows** (`0` missing dates, `0` duplicates, `0` nulls).
- **Weather Features (`ai/data/processed/weather_features_5yr.csv`)**: **`14,768` × `34`** (`14,656` non-null after 14d lag warmup).
- **Official Mandi Prices (`OFFICIAL_API` / `OFFICIAL_CSV`)**: **`0` rows** (validation rules in `ai/preprocessing/` verified via `test_preprocessing.py`).
- **`DEMO` Fixtures**: **`20` rows** (isolated from official datasets and model training).
