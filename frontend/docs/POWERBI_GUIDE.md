# Power BI Dashboard Guide (Chapter 9)

1. Open `/analytics` on `http://localhost:3000/analytics` and click **Export Power BI CSV (DEMO)** (or use your cleaned AGMARKNET CSV from `data/clean/`).
2. In **Microsoft Power BI Desktop**:
   - **Get Data → Text/CSV** → select `agrimarket_powerbi_demo.csv`.
   - **DAX Measures**:
     ```dax
     Supply Index = DIVIDE(AVERAGE(agrimarket_powerbi_demo[arrivals]), AVERAGE(agrimarket_powerbi_demo[usual_arrivals]), 0)
     Avg Modal Price = AVERAGE(agrimarket_powerbi_demo[modal_price])
     ```
   - **Recommended Report Pages**:
     - **Page 1 (Descriptive & Diagnostic)**: Slicers (`crop`, `market`), Line Chart (`date` vs `Avg Modal Price`), Clustered Column Chart (`arrivals` vs `usual_arrivals`).
     - **Page 2 (Cross-Mandi & Supply)**: Matrix (`crop` × `market` → `Avg Modal Price`, `Supply Index`), KPI Card (`Supply Index` with conditional formatting `> 1.2` High, `< 0.8` Low).
