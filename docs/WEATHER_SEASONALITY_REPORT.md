# Weather Seasonality & Anomalies Report (2021–2026)

Computed by `ai/eda/weather_seasonality.py` and `ai/eda/weather_anomalies.py` across `14,768` daily AP records (`weather_monthly_rainfall.png`, `weather_annual_rainfall.png`).

- **Seasonal Pattern**: Peak monsoon rainfall occurs across June–October (Kharif), with coastal districts (`Nellore`, `Krishna`, `East Godavari`) also receiving Northeast monsoon rain in October–December (Rabi onset).
- **Anomaly Detection (`z > 3.0`)**: Extreme single-day rainfall spikes and heat spikes are flagged per district in `weather_eda_summary.json` for downstream feature engineering (`rain_anomaly_z`).
