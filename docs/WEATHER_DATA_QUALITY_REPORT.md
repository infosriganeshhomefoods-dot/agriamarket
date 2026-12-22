# Weather Data Quality Report (Phase 3 Audit)

**Audited File**: `ai/data/interim/weather_ap_5yr.csv` (from 8 raw JSON files in `ai/data/raw/weather/`)  
**Window**: `2021-12-01` to `2026-12-20` (`1,846` expected calendar days per district) · **Classification**: `LIVE_WEATHER`

| District | Actual Rows | Expected Days | Missing Dates | Duplicates | Null Values | `temp_min > temp_max` | `rainfall < 0` |
|---|---:|---:|---:|---:|---:|---:|---:|
| Anantapur | 1,846 | 1,846 | 0 | 0 | 0 | 0 | 0 |
| Annamayya | 1,846 | 1,846 | 0 | 0 | 0 | 0 | 0 |
| East Godavari | 1,846 | 1,846 | 0 | 0 | 0 | 0 | 0 |
| Guntur | 1,846 | 1,846 | 0 | 0 | 0 | 0 | 0 |
| Krishna | 1,846 | 1,846 | 0 | 0 | 0 | 0 | 0 |
| Kurnool | 1,846 | 1,846 | 0 | 0 | 0 | 0 | 0 |
| Nellore | 1,846 | 1,846 | 0 | 0 | 0 | 0 | 0 |
| Visakhapatnam | 1,846 | 1,846 | 0 | 0 | 0 | 0 | 0 |
| **Total** | **14,768** | **14,768** | **0** | **0** | **0** | **0** | **0** |

**Conclusion**: All 8 AP district weather series are 100% complete, continuous, duplicate-free, and strictly separated from mandi prices.
