# Clean Data Dictionary & Download Log (Ch 8)

## Standard Units & Rules
- `modal_price`, `min_price`, `max_price`: **INR/quintal** (normalized from `rs/quintal` or `rs/kg * 100`; `min_price <= modal_price <= max_price`).
- `arrivals`: Optional non-negative float; **never invented** (`None` when absent from source).
- Deduplication key: `(market, commodity, variety, grade, arrival_date)`.
- Source classifications: `OFFICIAL_API`, `OFFICIAL_CSV`, `LIVE_WEATHER`, `DEMO`, `UNVERIFIED_SECONDARY`, `PREDICTED` (`DEMO` strictly separated).
- Master crop names: `chilli`, `tomato`, `onion`, `paddy`, `maize`.

## Dataset Download Log
| Dataset | Source | Download Date | Label | Notes |
|---------|--------|---------------|-------|-------|
| `agmarknet_demo.csv` | Internal fixture | 2026-12-22 | DEMO | Replace with AGMARKNET CSV export |
| `weather_demo.csv` | Internal fixture | 2026-12-22 | DEMO | Replace with IMD / Open-Meteo export |
