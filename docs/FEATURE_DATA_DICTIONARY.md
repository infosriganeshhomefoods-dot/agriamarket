# Feature Data Dictionary (Phase 4)

| Feature | Source Module | Unit | Definition & Cutoff Rule |
|---|---|---|---|
| `temp_max_lag_{1,3,7,14}` | `weather_features.py` | °C | Max temp shifted by 1–14 days (`<= t - 1`) |
| `temp_min_lag_{1,3,7,14}` | `weather_features.py` | °C | Min temp shifted by 1–14 days (`<= t - 1`) |
| `rain_lag_{1,3,7,14}` | `weather_features.py` | mm | Daily precipitation shifted by 1–14 days |
| `temp_range_lag_1` | `weather_features.py` | °C | `(temp_max - temp_min)` at `t - 1` |
| `rain_roll_{7d,14d}` | `weather_features.py` | mm | Sum of rainfall over `[t-7, t-1]` / `[t-14, t-1]` |
| `temp_{max,min}_roll_7d` | `weather_features.py` | °C | Mean temp over `[t-7, t-1]` |
| `rain_anomaly_z` | `weather_features.py` | Z-score | `(rain[t-1] - expanding_mean) / expanding_std` |
| `day_of_week`, `month`, `quarter`, `season` | `temporal_features.py` | Calendar | `kharif` (Jun–Oct), `rabi` (Nov–Feb), `zaid_summer` (Mar–May) |
| `price_lag_{1,3,7,14,30}` | `price_features.py` | INR/quintal | Official modal price shifted by 1–30 days |
| `price_roll_{mean,std}_{7,14,30}` | `price_features.py` | INR/quintal | Rolling mean/std ending at `t - 1` |
| `price_volatility_7d` | `price_features.py` | Ratio | `price_roll_std_7 / price_roll_mean_7` |
| `mandi_rel_price_lag_1` | `market_features.py` | Ratio | Mandi `price_lag_1` / crop daily mean `price_lag_1` |
