# Clean Data Dictionary & Download Log (Ch 8)

## Standard Units & Rules
- `modalPrice`, `minPrice`, `maxPrice`: **Rs per quintal** (must be `> 0`, `minPrice <= modalPrice <= maxPrice`).
- `arrivals`: Tonnes or quintals consistent per mandi (`>= 0`).
- Deduplication key: `(market, commodity, variety, date)`.
- Master crop names: `chilli`, `tomato`, `onion`, `paddy`, `maize`.

## Dataset Download Log
| Dataset | Source | Download Date | Label | Notes |
|---------|--------|---------------|-------|-------|
| `agmarknet_demo.csv` | Internal fixture | 2026-12-22 | DEMO | Replace with AGMARKNET CSV export |
| `weather_demo.csv` | Internal fixture | 2026-12-22 | DEMO | Replace with IMD / Open-Meteo export |
