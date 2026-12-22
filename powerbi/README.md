# AgriMarket Intelligence AI — Senior Pro-Level Power BI Analytics (Ch 9)

## Star-Schema Data Model
```
DimCrop (crop) ──────────┐
DimMarket (market, dist) ├──> FactMarketPrices (date, modal_price, arrivals, usual_arrivals, forecast_low/mid/high)
DimDate (Date, Month) ───┘
```

## Setup in Microsoft Power BI Desktop
1. Open **Power BI Desktop → Transform Data → Advanced Editor** and paste `powerquery_transform.m` (or load `agrimarket_powerbi_sample.csv` / export fresh CSV from `http://localhost:3000/analytics`).
2. Create `DimDate`, `DimCrop`, and `DimMarket` dimension tables and link `1:*` relationships to `FactMarketPrices`.
3. Paste all DAX measures from `measures.dax` into your model.
4. Build the 4-level executive report:
   - **Page 1 (Descriptive)**: KPI Cards (`Latest Modal Price`, `7D Moving Avg Price`, `Price Volatility`), Line Chart (`modal_price` by `Date`).
   - **Page 2 (Diagnostic)**: Clustered Bar (`arrivals` vs `usual_arrivals` by `market`), Scatter (`Supply Index` vs `modal_price`).
   - **Page 3 (Predictive)**: Line + Range Band (`forecast_low`, `forecast_mid`, `forecast_high`), KPI (`Forecast Upside %`).
   - **Page 4 (Prescriptive)**: Conditional-formatted Matrix (`crop × market`) with `Supply Signal`.
