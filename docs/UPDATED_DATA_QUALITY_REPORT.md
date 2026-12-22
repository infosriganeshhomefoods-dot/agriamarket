# Updated Data Quality Report (Phase 5B)

- **Weather (`ai/data/interim/weather_ap_5yr.csv`)**: **`14,768` rows** (`0` missing, `0` duplicates, `0` nulls, `0` invalid values).
- **Weather Features (`ai/data/processed/weather_features_5yr.csv`)**: **`14,768` × `34`** (`14,656` non-null after 14d lag warmup).
- **Official Mandi Prices**: **`0` rows** (validation & provenance suite ready; `datagov_client.py` updated to load `.env` automatically and attach `source_name`, `source_resource_id`, `source_url`, `fetched_at`).
- **`DEMO` Prices**: **`20` rows** (isolated from official records).
