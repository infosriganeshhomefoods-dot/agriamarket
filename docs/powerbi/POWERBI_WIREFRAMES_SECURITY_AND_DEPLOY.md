# AgriMarket Intelligence AI 2.0 — 10-Page Report Wireframes, Security & Deployment Guide

## 1. 10-Page Report Architecture (`report.json`) & 25 BI Capabilities

| Page | Display Name | BI Features Covered | Key Visuals & DAX |
| :--- | :--- | :--- | :--- |
| **01** | `01 Executive Command Centre` | #1 Executive Centre, #3 KPI Cards, #5 Alerts | KPI Cards (`Total Price Records`, `Active Mandis`, `Latest Modal Price`, `MoM %`), Alert Banner, Top Crops |
| **02** | `02 State & District Intelligence` | #2 Multi-State AP vs TG, #4 Scorecard, #7 Geospatial | Dual-Series Line (`AP Avg Modal Price` vs `Telangana Avg Modal Price`), Filled Map (`DimDistrict`), `Mandi Price Rank` |
| **03** | `03 Mandi Explorer` | #6 Explorer, #9 Comparison, #10 Variety/Grade | Slicers (`State`, `District`, `Mandi`, `Crop`, `Variety`, `Grade`), Matrix with `Market Price vs State Avg` |
| **04** | `04 Crop Intelligence` | #8 Trends, #11 Spread/Arbitrage, #12 Volatility, #13 Seasonality | `7D` & `30D Moving Avg Price`, `Price Volatility (StdDev)`, `Coefficient of Variation %`, `DimDate[Season]` |
| **05** | `05 Price Forecasting` | #14 Forecast Dashboard, #15 Confidence & Error | `FactForecast` (`mae`, `rmse`, `coverage_80`), `Best Model MAE` vs `Naive Baseline MAE`, `MAE Improvement %` |
| **06** | `06 AI & Explainability` | #16 Model Comparison, #17 What-If, #18 Anomalies, #19 SHAP | Clustered Bar by `DimModel`, `'Price Shock %'` What-If Slider (`Simulated Net Income`), `FactPriceShocks[top_shap_drivers]` |
| **07** | `07 Weather Intelligence` | #20 Weather-Market, #21 District Weather Risk | `FactWeather` (`rain_mm`, `temp_max`, `heavy_rain_flag`, `heat_stress_flag`) vs `Average Modal Price` |
| **08** | `08 Supply & Arrival Analytics` | #22 Arrival & Supply Intelligence | `FactArrivals` (`arrivals_available = False` honest state notice; preserves `null` without fabrication) |
| **09** | `09 Risk & Early Warning` | #23 Early Warning System | Combined `Total Price Shocks`, `Arbitrage Opportunity Flag`, `heat_stress_flag`, `Data Freshness` |
| **10** | `10 Data Quality & Administration` | #24 Governance, #25 Self-Service BI | `FactDataQuality`, `Data Completeness %`, `Official/Secondary/Community Source Records`, `Metric Selector` |

---

## 2. Security (RLS / OLS), Refresh & Deployment

- **Row-Level Security (`powerbi/rls_and_parameters.dax`):**
  - `AP_Analyst`: `DimState[StateName] = "Andhra Pradesh"`
  - `Telangana_Analyst`: `DimState[StateName] = "Telangana"`
  - `Executive_Admin`: `TRUE()`
- **Refresh Pipeline:** Run `python ai/training/export_powerbi_enterprise.py` or connect Power BI scheduled refresh to `GET /api/bi/export/<TableName>`.
- **Dev → Test → Prod:** Edit `.pbip` in Power BI Desktop (Dev) → Validate row counts & RLS "View As" (Test) → Publish to Power BI Service workspace with scheduled refresh (Prod).
