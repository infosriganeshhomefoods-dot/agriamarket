# Demo Script & Viva Preparation (Chapter 27)

## 1. Live Demo Order
1. **Landing (`/`)**: Show Telugu default UI and toggle to English.
2. **Farmer Login (`/login` -> `/farmer`)**: Log in as Farmer, view today's price, 7-day mini chart, and shock alert.
3. **Market Forecast (`/market`)**: Select crop & mandi, show history line, 7-day uncertainty band, arrivals bars, market comparison, and SHAP plain-word reasons.
4. **Profit Comparison (`/profit`)**: Compare intermediary vs direct industry net income & profit.
5. **List Produce (`/sell`)**: Create a produce listing and view ranked buyer matches with score breakdown.
6. **Buyer Offer (`/buyer/requirements` -> `/offers`)**: Switch to verified Buyer, send an offer, switch back to Farmer, accept offer, and show post-acceptance contact reveal.
7. **Leaf & Soil Health (`/health/leaf`, `/health/soil`, `/health/result`)**: Upload leaf photo (show confidence & uncertain handling), upload/confirm Soil Health Card (show 2-year re-test warning), and view possible causes with evidence.
8. **Preservation & Storage (`/preserve`, `/storage`)**: Show sourced guidance, Read Aloud, store-or-sell calculator, and nearby `2dsphere` storage search.
9. **Insurance Assist (`/insurance`)**: Fill form with voice/typing, show summary with *"not yet submitted"* notice and **Proceed to Official PMFBY Portal** button.

## 2. Likely Viva Questions & Short Answers
| Question | Short Answer |
|----------|--------------|
| How do you collect soil data when soil keeps changing? | From the Soil Health Card or lab report with its test date as a reference; reports >2 years old show a re-test warning, and optional IoT adds live readings. |
| Why not only LSTM? | We compare Naive, ARIMA, Random Forest, XGBoost, LightGBM quantile, and LSTM using walk-forward validation and keep the best measured model. |
| How is data leakage avoided? | Time-ordered train/test splits and features computed strictly from past values (`lag_0..28`, rolling windows). |
| Is the crop diagnosis certain? | No; it lists possible causes with confidence and evidence, and advises consulting an agriculture officer. |
| Do you submit insurance? | No; we validate and prepare a summary, then redirect the farmer to `pmfby.gov.in`. |
| How are buyers trusted? | Admin verification against official licence/GST sources with a dated audit record. |
| What is new here? | Integration of 7-day forecast with range, net-income comparison, verified buyers, storage, and soil-aware crop health in Telugu and English. |
