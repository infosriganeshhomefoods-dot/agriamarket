# Advanced EDA Report (Phase 4 — Weather Observed, Market Pending)

## 1. Weather EDA (`14,768` Open-Meteo Observations, `2021-12-01` → `2026-12-20`)
- **Districts**: 8 AP districts (`1,846` days each, `0` missing values).
- **Generated Figures (`ai/data/reports/figures/`)**:
  - `weather_district_temperatures.png`
  - `weather_monthly_rainfall.png`
  - `weather_annual_rainfall.png`
- **Key Findings**:
  - Coastal AP (`East Godavari` `8,146.2 mm`, `Visakhapatnam` `7,837.7 mm`) recorded ~2× the 5-year cumulative rainfall of Rayalaseema (`Anantapur` `3,637.5 mm`, `Kurnool` `3,732.5 mm`).
  - `Annamayya` had the coolest mean max/min (`30.34°C` / `20.30°C`), while `Guntur` (`33.94°C`) and `Kurnool` (`33.88°C`) had the highest mean max temperatures.

## 2. Official Market Price EDA Status
- **Status**: `data_not_available` (`0` official records; `20` `DEMO` records strictly excluded).
- **Limitation**: No price-weather correlation or supply-demand conclusions are drawn until official AGMARKNET / `data.gov.in` records are imported.
