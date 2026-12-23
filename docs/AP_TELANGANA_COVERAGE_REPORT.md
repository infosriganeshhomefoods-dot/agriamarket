# Andhra Pradesh & Telangana Coverage Report

**Project:** AgriMarket Intelligence AI 2.0  
**Historical Dataset:** `COMMUNITY_HISTORICAL` (`ai/data/processed/hf_ap_ts_5yr_2021_2026.parquet`)  
**Live API Dataset:** `SECONDARY_API` (`api.dharun.dev`)  
**Official Dataset:** `OFFICIAL_CSV` (`data.gov.in`)

---

## 1. State-Wise Historical Coverage (`2021-12-01` to `2026-04-20`)

| State | Clean Rows | Unique Districts | Unique Markets | First Date | Last Date | Unique Trading Dates |
| :--- | ---: | ---: | ---: | :--- | :--- | ---: |
| **Andhra Pradesh** | 25,583 | 12 | 69 | `2021-12-01` | `2026-04-20` | 1,562 |
| **Telangana** | 140,308 | 14 | 244 | `2021-12-01` | `2026-04-20` | 1,569 |
| **Total** | **165,891** | **26** | **313** | **`2021-12-01`** | **`2026-04-20`** | — |

---

## 2. Crop-Wise Historical Coverage

| Normalized Crop | Clean Rows | States Covered | Unique Districts | Unique Markets | Date Range |
| :--- | ---: | :--- | ---: | ---: | :--- |
| **Paddy** | 91,767 | AP, Telangana | 21 | 217 | `2021-12-01` to `2026-04-20` |
| **Tomato** | 26,649 | AP, Telangana | 14 | 64 | `2021-12-01` to `2026-04-20` |
| **Maize** | 22,909 | AP, Telangana | 19 | 159 | `2021-12-01` to `2026-04-20` |
| **Dry Chillies** | 12,309 | AP, Telangana | 12 | 31 | `2021-12-01` to `2026-04-20` |
| **Onion** | 12,257 | AP, Telangana | 10 | 33 | `2021-12-01` to `2026-04-18` |

---

## 3. Live & Official Coverage (`2026-12-22` to `2026-12-23`)

- **Official CSV (`OFFICIAL_CSV`):** `161` Andhra Pradesh records.
- **India Mandi API (`SECONDARY_API`):** `25` Andhra Pradesh records + `7` Telangana records (`2026-12-23`).
- **Demo Fixtures (`DEMO`):** `19` Andhra Pradesh + `1` Telangana (strictly excluded from production analytics).
