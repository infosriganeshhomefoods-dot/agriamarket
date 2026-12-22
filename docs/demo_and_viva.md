# Demo Script, Model Cards & Viva Q&A

## Live Demo Walkthrough (5–7 Minutes)
1. **Landing & Telugu Toggle (`/`)**: Show Telugu default, switch to English, highlight 5-crop `DEMO` dashboard.
2. **Market & Forecast (`/market`)**: Show 7-day forecast uncertainty band (`low`/`mid`/`high`), arrivals, and shock alert.
3. **Power BI Analytics (`/analytics`)**: Show 4 analytics levels, Supply Index KPI, and click **Export Power BI CSV (DEMO)** (`powerbi/measures.dax`).
4. **Direct Selling & Profit (`/sell`)**: Compare mandi vs buyer net income after transport and commission.
5. **Preservation & Storage (`/storage`)**: Play Telugu read-aloud (`ListenButton`), test Store-or-Sell (`>7 days` warning).
6. **Leaf & Soil Health (`/health`)**: Upload leaf photo, show confidence & uncertain notice, test 2+ year soil re-test warning.
7. **Crop Insurance (`/insurance`)**: Show Telugu voice fallback, *"not yet submitted"* notice, and `pmfby.gov.in` redirect.
8. **Auth, Buyer & Admin (`/login`, `/buyer`, `/admin`)**: Show role-based portals and MongoDB Atlas persistence.

## Model Cards & Limits
- **Price Forecast (`ml-service`)**: Baseline trend/quantile + walk-forward evaluation (`Naive`, `RandomForest`, `GradientBoostingRegressor`) in `ml-service/models/price_metrics.json`. Do not treat 7-day bands as guaranteed prices.
- **Leaf Screening (`ml-service`)**: Heuristic v1 endpoint + EfficientNetB0 Colab training notebook (`02_leaf_efficientnet_colab.ipynb`). Screening hint only; confirm with an agriculture officer.

## Viva Q&A Highlights
- **Why is JWT not in `localStorage`?** To prevent XSS token theft; stored in React memory (`src/lib/auth.tsx`).
- **Why is farmer phone hidden until offer acceptance?** DPDP privacy & preventing off-platform spam (`GET /api/offers/:id/contact` enforces `status === 'accepted'`).
- **Why doesn't the app submit PMFBY insurance directly?** No unofficial scraping/auto-filling of government portals; prepares a verified draft and redirects to `pmfby.gov.in`.
