# Five-Year Historical Coverage Report (`2021-12-01` to `2026-12-20`)

| Data Stream | Classification | Records Audited | Date Coverage | Districts / Mandis Covered | Completeness |
|---|---|---:|---|---|---|
| **Open-Meteo Weather Archive** | `LIVE_WEATHER` | **14,768** | `2021-12-01` → `2026-12-20` | 8 AP districts (`1,846` days each) | **100%** (for 8 districts) |
| **Official AGMARKNET / `data.gov.in` Prices** | `OFFICIAL_API` / `OFFICIAL_CSV` | **0** | None imported | 0 discovered AP mandis | **0%** (Blocked: no `DATA_GOV_API_KEY` or CSVs) |
| **Demo Seed Prices (`data/clean/merged_prices.csv`)** | `DEMO` | **20** | `2026-12-01` → `2026-12-17` | 5 sample mandis (excluded from official metrics) | N/A (Synthetic fixture) |
| **Unverified Secondary Archives** | `UNVERIFIED_SECONDARY` | **0** | None imported | 0 | **0%** |

> **Note on Calendar vs Trading Days**: When official mandi records are imported, completeness must be measured against actual mandi trading days rather than 365 calendar days/year, because mandis close on Sundays and public holidays.
