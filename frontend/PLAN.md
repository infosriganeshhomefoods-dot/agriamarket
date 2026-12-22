# AgriMarket Intelligence AI: roadmap

The project report describes a full platform for farmers, buyers and administrators. It is delivered in milestones, each usable on its own. Version 1 covers tomato, onion, dry chilli, paddy and maize in selected Andhra Pradesh mandis.

## 1. Product surface (done)

- Landing page, Prices screen and Sell screen, in Telugu and English, with advice read aloud
- Price range, supply signal, price-shock alert, sell-or-wait advice, mandi comparison
- Ranked direct offers, side-by-side profit ledger, editable costs
- All data is sample data from `src/data/fixtures.ts`

## 2. Data model and price history

- Postgres tables for crops, mandis, prices, forecasts, listings, requirements, offers and storage sites
- Import AGMARKNET / data.gov.in history with the report's cleaning rules; a daily job adds new days
- Prices screen reads the database and shows the last update date
- Needs from the owner: a data.gov.in API key

## 3. Accounts and roles

- Register and log in as farmer or buyer, with consent in both languages; administrators are added by hand
- Every record is checked for ownership on the server

## 4. Forecast models

- Train the report's models in Python (naive baseline, ARIMA, Random Forest, XGBoost, LightGBM quantile, LSTM) with walk-forward validation
- Publish daily forecasts, ranges, Isolation Forest alerts and SHAP values to the database
- Show measured MAE and range coverage. Use a model only if it beats the naive baseline

## 5. Live marketplace

- Farmer listings, buyer requirements, offers and replies; contacts shared only after acceptance
- Administrator screen to verify buyers with a dated record; unverified buyers cannot post
- Delivery and payment status, problem reports, audit log

## 6. Crop health

- Leaf photo screening with a confidence figure and a "not sure" answer below a tested limit
- Soil report upload; the farmer confirms every value; re-test warning after 2 years
- Causes listed with their evidence. Crop ranges come from ICAR or university sources and are reviewed by an agriculture officer

## 7. Storage and preservation

- Verified warehouses and cold rooms by distance, with contact and last verified date
- Harvest signs and storage advice for each crop, checked against published guidance

## 8. Crop insurance and voice input

- Insurance details form, printable summary, link to the official PMFBY portal, and a clear "not yet submitted" message
- Speak to fill in crop, quantity and form fields; numbers are confirmed on screen

## 9. Field sensors and release checks

- Optional ESP32 readings with device keys and range checks
- The report's test cases T1 to T10, a security review, and trials with at least five farmers

## Choices that differ from the report

- **Web app and API:** one TypeScript app on Netlify in place of separate React and Express servers.
- **Database:** managed Postgres in place of MongoDB. Prices, offers and listings are closely related records.
- **Models:** still trained in Python, but run on a schedule that saves results, so no Python server has to stay awake.
