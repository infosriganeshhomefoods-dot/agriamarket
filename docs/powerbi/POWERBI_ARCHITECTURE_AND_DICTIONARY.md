# AgriMarket Intelligence AI 2.0 — Enterprise Power BI Architecture & Data Dictionary

## 1. Architecture & Storage Mode Decision

- **Data Flow:** MongoDB Atlas (`prices`, `dl_forecasts`) & Python Analytics (`ai/training/export_powerbi_enterprise.py`, `train_5yr_benchmark.py`) → Curated Star Schema CSVs (`powerbi/data/`) & REST Export API (`/api/bi/export/:table`) → Power BI Desktop (`Import` mode, `.pbip` + TMDL).
- **Why Import Mode:** With `165,891` `FactMarketPrices` rows and `29,536` `FactWeather` rows (~20 MB total CSV), **Import mode** delivers sub-second DAX queries, full Time Intelligence (`DATEADD`, `SAMEPERIODLASTYEAR`, `DATESINPERIOD`), What-If parameters, and zero paid Microsoft Fabric / Premium capacity cost.

---

## 2. Database-to-Power-BI Mapping

| MongoDB / Python Source | Power BI Table | Granularity |
| :--- | :--- | :--- |
| `prices` (`COMMUNITY_HISTORICAL`) | `FactMarketPrices` | Daily × Mandi × Crop × Variety × Grade (`165,891` rows) |
| `weather_ap_5yr.csv` + `weather_ts_5yr.csv` | `FactWeather` | Daily × District (`29,536` rows, `8` AP + `8` TG districts) |
| `benchmark_5yr_results.json` | `FactForecast` / `FactForecastMetrics` | State × Crop × Model (`50` rows, `h = 7`) |
| `IsolationForest` + `SHAP` | `FactPriceShocks` | Top 25 shock events × 10 series (`250` rows) |
| `prices` (arrivals check) | `FactArrivals` | `1,000`-row schema (`arrivals_available = False`, `null` quantities) |
| Audit & Sync logs | `FactDataQuality` | Source × State summary (`7` rows) |

---

## 3. Star Schema & Relationships (`model.tmdl`)

- **Dimensions (`9`):** `DimDate` (`1,846`), `DimState` (`2`), `DimDistrict` (`27`), `DimMandi` (`313`), `DimCrop` (`5`), `DimVariety` (`52`), `DimGrade` (`10`), `DimSource` (`6`), `DimModel` (`6`).
- **Relationships:** All `1:*` single-direction filters from Dimensions to `FactMarketPrices`, `FactWeather`, and `FactForecast` (defined in `powerbi/AgriMarket_Intelligence_AI.SemanticModel/definition/model.tmdl`).
- **Source Separation:** `DEMO` records are strictly excluded from `/api/bi/summary` and `FactMarketPrices`.
