# Data Source Provenance Report

**Project:** AgriMarket Intelligence AI 2.0  

---

## 1. Source Classification Matrix

| Classification | Source | Purpose | Coverage |
| :--- | :--- | :--- | :--- |
| `OFFICIAL_CSV` | `data.gov.in` resource `9ef84268-d588-465a-a308-a864a43d0070` CSV export | Primary government mandi observations | `161` AP records |
| `SECONDARY_API` | `https://api.dharun.dev/v1/mandi` | Rolling 30-day live mandi price sync (3h interval) | `25` AP + `7` Telangana records (`2026-12-23`) |
| `COMMUNITY_HISTORICAL` | Hugging Face `DHIVAKARNAIDUSUNKARI/mandi-india-daily-prices-2001-2026` | 5-year historical mandi price archive (`2021-12-01` to `2026-04-20`) | `165,891` rows (`25,583` AP + `140,308` Telangana) |
| `LIVE_WEATHER` | Open-Meteo Historical Archive API | 5-year daily weather (`2021-12-01` to `2026-12-20`) | `14,768` AP rows (`8` districts) + `14,768` Telangana rows (`8` districts) |
| `WEATHER_FORECAST` | `https://meteotrend.com/forecast/in/vijayawada/` | Live Vijayawada multi-day forecast summary | On-demand `/api/weather/forecast` |
| `DEMO` | Local seed fixtures | Offline fallback / UI testing only | `20` rows (excluded from analytics) |

---

## 2. Hugging Face Dataset Card & Licensing Audit

- **Hugging Face Card License:** `other`
- **Upstream Attribution:** Compiled from AGMARKNET / `data.gov.in` Variety-wise Daily Market Prices (`35985678-0d79-46b4-9ed6-6f13308a1d24`) via Manas Khandelwal's Kaggle compilation (`doi:10.34740/kaggle/dsv/15888319`), citing Government Open Data License – India (GODL-India).
- **Disclaimer:** The Hugging Face repository explicitly states it is an independent compilation not endorsed by AGMARKNET or the Government of India, and lacks arrival quantities. Accordingly, all records imported from it are tagged `COMMUNITY_HISTORICAL` rather than `OFFICIAL_API` or `OFFICIAL_CSV`.
