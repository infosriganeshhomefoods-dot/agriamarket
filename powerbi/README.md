# AgriMarket Intelligence AI 2.0 — Senior Pro-Level Power BI Analytics

## 1. Star-Schema Data Model (`powerbi/data/`)

Generated directly from our verified 5-year Andhra Pradesh & Telangana dataset (`165,891` rows, `2021-12-01` to `2026-04-20`), Open-Meteo 5-year weather archive (`29,536` rows), and trained ML benchmark (`FactForecastMetrics.csv`, `FactPriceShocks.csv`):

```
DimDate (DateKey, Date, Year, Quarter, MonthName, Season) ──┐
DimCrop (CropKey, CropName, HarvestSign, Preservation) ─────┼──> FactMarketPrices (165,891 rows)
DimMarket (MarketKey, state, district, market, RecordCount) ┘
                                                                 + FactForecastMetrics (Naive, ARIMA, RF, XGB, LGBM Quantile)
                                                                 + FactPriceShocks (Isolation Forest + SHAP drivers)
```

## 2. Setup in Microsoft Power BI Desktop

1. **Import Tables:** Open **Power BI Desktop → Get Data → Text/CSV** and load all 6 CSVs from `powerbi/data/` (`DimDate.csv`, `DimCrop.csv`, `DimMarket.csv`, `FactMarketPrices.csv`, `FactForecastMetrics.csv`, `FactPriceShocks.csv`), or use `powerquery_transform.m`.
2. **Create Star-Schema Relationships (`Model` view):**
   - `DimDate[DateKey]` `1:*` `FactMarketPrices[DateKey]`
   - `DimCrop[CropKey]` `1:*` `FactMarketPrices[CropKey]`
   - `DimMarket[MarketKey]` `1:*` `FactMarketPrices[MarketKey]`
3. **Apply Executive Theme:** **View → Themes → Browse for themes →** select `powerbi/agrimarket_theme.json`.
4. **Add DAX Measures:** Copy measures from `powerbi/measures.dax` into a dedicated `_Measures` table.

## 3. Recommended 5-Page Executive Report Layout

- **Page 1 — Descriptive Market Overview (AP & Telangana):**
  - KPI Cards: `Total Price Records`, `Active Mandis`, `Active Districts`, `Latest Modal Price`, `MoM Price Change %`.
  - Dual-series Line Chart: `AP Avg Modal Price` vs `Telangana Avg Modal Price` by `DimDate[YearMonth]`.
  - Slicers: `DimMarket[state]`, `DimCrop[CropName]`, `DimDate[Season]`.
- **Page 2 — Diagnostic Analytics (Weather, Volatility & Price Shocks):**
  - Scatter / Combo Chart: `Avg Rainfall (mm)` vs `Average Modal Price` across `DimDate[YearMonth]`.
  - Table: `FactPriceShocks` showing `date`, `state`, `crop`, `modal_price`, `ret_7d_pct`, and `top_shap_drivers` (from Isolation Forest + SHAP).
- **Page 3 — Predictive ML Model Comparison:**
  - Clustered Bar Chart: `FactForecastMetrics[mae]` by `model` (`Naive`, `ARIMA`, `RandomForest`, `XGBoost`, `LightGBM_Quantile`) and `crop`.
  - KPI Cards: `Best Model MAE (INR)`, `Naive Baseline MAE (INR)`, `MAE Improvement vs Naive %`, `LightGBM 80% Coverage %`.
- **Page 4 — Prescriptive Selling & Storage Matrix:**
  - Matrix (`DimCrop[CropName]` × `DimMarket[state]`): `Estimated Net Income (20q Direct)`, `Estimated Net Income (20q Mandi)`, `Direct Selling Advantage (INR)`, plus `DimCrop[HarvestSign]` and `DimCrop[PreservationGuidance]`.
- **Page 5 — Data Provenance & Coverage Audit:**
  - Breakdown by `source_classification` (`COMMUNITY_HISTORICAL`), `DimMarket[FirstDate]`, `DimMarket[LastDate]`, and `DimMarket[RecordCount]`.
