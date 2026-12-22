# AgriMarket Intelligence AI — Power BI Analytics (Ch 9)

## Quick Start in Microsoft Power BI Desktop
1. Open **Power BI Desktop**.
2. Click **Get Data → Text/CSV** and select `agrimarket_powerbi_sample.csv` (or export fresh data from `http://localhost:3000/analytics` → **Export Power BI CSV (DEMO)**).
3. Open **Modeling → New Measure** and paste the measures from `measures.dax`.
4. Build the 4-level dashboard:
   - **Page 1 (Descriptive)**: KPI cards (`Latest Modal Price`, `Supply Index`), Line chart (`modal_price` by `date`).
   - **Page 2 (Diagnostic)**: Clustered Bar chart (`arrivals` vs `usual_arrivals` by `market`).
   - **Page 3 (Predictive)**: Line + Range Band (`forecast_low`, `forecast_mid`, `forecast_high`) + `Forecast Spread`.
   - **Page 4 (Prescriptive)**: Matrix (`crop` × `market` with `Supply Signal`) for sell-now vs store decisions.
