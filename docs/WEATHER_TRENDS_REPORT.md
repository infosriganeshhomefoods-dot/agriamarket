# Weather Trends Report (2021-12-01 to 2026-12-20)

Source: `ai/data/reports/weather_eda_summary.json` (`scipy.stats.linregress` over `1,846` daily observations per district).

| District | Mean Max (°C) | Mean Min (°C) | `temp_min` Slope (°C/yr) | `temp_min` p-value | 5-Yr Total Rain (mm) |
|---|---:|---:|---:|---:|---:|
| Anantapur | 33.49 | 23.06 | +0.1537 | 0.001175 | 3,637.5 |
| Annamayya | 30.34 | 20.30 | +0.2122 | 0.000002 | 3,938.9 |
| East Godavari | 32.79 | 24.12 | +0.1368 | 0.001838 | 8,146.2 |
| Guntur | 33.94 | 24.15 | +0.2987 | 0.000000 | 6,054.3 |
| Krishna | 33.70 | 24.07 | +0.2928 | 0.000000 | 6,311.2 |
| Kurnool | 33.88 | 23.36 | +0.3128 | 0.000000 | 3,732.5 |
| Nellore | 33.59 | 24.20 | +0.3618 | 0.000000 | 6,130.4 |
| Visakhapatnam | 31.69 | 23.66 | +0.2501 | 0.000000 | 7,837.7 |

*Note: Trend slopes reflect the 2021–2026 sample window only and are not used directly as mandi price predictors.*
