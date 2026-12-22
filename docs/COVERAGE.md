# AgriMarket Intelligence AI — Feature & Report Coverage Tracker

This file tracks every chapter of the project report (Chapters 1–29), Functional Requirements (FR1–FR12), Acceptance Tests (T1–T20), and Section 15 requirements.
Status values: `done`, `partial`, `pending`, `future`.

## 1. Report Chapters (Ch 1–29)

| Ch | Item | Phase | Status | Evidence |
|----|------|-------|--------|----------|
| 1 | Abstract | 0, 11 | done | [docs/overview.md](overview.md), [README.md](../README.md) |
| 2 | Introduction, v1 scope & out-of-scope limits, user roles | 0, 11 | done | [docs/overview.md](overview.md) |
| 3 | Literature review (only report's studies) | 11 | done | [docs/literature.md](literature.md) |
| 4 | Problem statement, objectives, existing vs proposed system, advantages | 0, 11 | done | [docs/overview.md](overview.md) |
| 5 | Feasibility & requirements (FR1–FR12, non-functional targets) | 0–10 | done | Tracked in Section 2 below |
| 6 | System architecture, 8 modules, data flow, use cases, sequence diagram | 0 | done | [docs/architecture.md](architecture.md) |
| 7 | Setup, folder structure, env examples, Git workflow | 0 | done | [.gitignore](../.gitignore), env examples, lock files |
| 8 | Data sources, cleaning rules, Rs/quintal, master name list, download dates | 2 | done | `ml-service/training/{fetch_prices,clean_prices,master_names,merge_weather}.py`, `test_cleaning.py` |
| 9 | Four analytics levels, 7 EDA checks, supply signals, crop choice info, dashboard | 2, 10 | done | `eda.ipynb`, `signals.js`, `/api/prices/signals`, `Market.jsx`, `FarmerDashboard.jsx` |
| 10 | ML forecasting (horizons 1–7, models, walk-forward, shock, SHAP) | 3 | done | `ml-service/app/{features,shock,routers/forecast}.py`, `training/train_price.py`, `test_forecast.py` |
| 11 | Deep learning (LSTM, EfficientNetB0 leaf classifier, Grad-CAM, AI endpoints) | 3, 4 | done | `leaf_training_colab.ipynb`, `train_leaf.py`, `evaluate_leaf.py`, `app/routers/leaf.py`, `test_leaf.py` |
| 12 | Soil OCR, rules engine, example causes, ESP32 15-min, TLS, calibration, pH, optional NPK | 5, 9 | done | Soil OCR/rules + `esp32_node.ino`, `simulator.js`, `/api/iot/*`, `Devices.jsx` |
| 13 | Global agricultural technologies info page (satellite/drones as future) | 7, 11 | done | `Preserve.jsx` global tech section (satellite/drones marked future) |
| 14 | Harvest signs, preservation for 5 crops, store-or-sell, nearby 2dsphere storage | 7 | done | `storage.js`, `guidance.js`, `storage.test.js`, `Preserve.jsx`, `Storage.jsx` |
| 15 | Direct selling workflow, match score, profit formula, verified contacts only | 6 | done | `formulas.js`, marketplace routes/tests, `Sell`, `Offers`, `Profit`, `Buyer*`, `AdminBuyers` |
| 16 | Crop insurance PMFBY Method 1 (redirect), Method 2 (future), premium facts | 8 | done | `insurance.js`, `Insurance.jsx`, `insurance.test.js`, `Insurance.test.jsx` |
| 17 | Telugu & English voice support (speak/listen, typing fallback, confirm numbers) | 8 | done | `client/src/utils/voice.js`, `Insurance.jsx`, `Preserve.jsx` |
| 18 | Database design (all 14 MongoDB collections and indexes) | 1 | done | 18 Mongoose models in `server/src/models/` |
| 19 | Backend Express API routes & scheduled daily job with logs | 1–9 | done | All API routes including `/api/admin/{monitoring,audit}` |
| 20 | Frontend React pages (mobile-first 360px, Telugu default, Recharts forecast) | 3–10 | done | All 20+ React screens implemented including `/farmer`, `/admin/monitoring`, `/settings` |
| 21 | Cybersecurity & privacy (DPDP Act, controls, audit, backup/restore, ZAP) | 10 | done | Helmet CSP, `sanitizeFilter`, Zod, RBAC, [SECURITY_AND_TESTING.md](SECURITY_AND_TESTING.md) |
| 22 | Testing (unit, API, model, integration, usability with 5+ farmers, T1–T20) | 10 | partial | Automated unit/API/UI tests T1–T20 pass; 5-farmer live usability checklist in [SECURITY_AND_TESTING.md](SECURITY_AND_TESTING.md) |
| 23 | Deployment & monitoring (Netlify/Vercel, Render, Atlas, CI, private storage, retraining) | 11 | done | [.github/workflows/ci.yml](../.github/workflows/ci.yml), `render.yaml`, `netlify.toml`, [DEPLOYMENT.md](DEPLOYMENT.md) |
| 24 | 16-week implementation plan & team roles | 0 | done | [docs/plan.md](plan.md) |
| 25 | Results (filled only from real runs, with data period, crops, markets, screenshots) | 3, 4, 11 | partial | [RESULTS.md](RESULTS.md) (CI & `DEMO` verified; real AGMARKNET/Colab tables ready to fill) |
| 26 | Limitations, future scope & conclusion | 11 | done | [docs/limitations.md](limitations.md) |
| 27 | Demo order & viva questions | 11 | done | [docs/demo_and_viva.md](demo_and_viva.md) |
| 28 | References (only report references) | 11 | done | [docs/references.md](references.md) |
| 29 | Feature coverage checklist cross-check | 11 | done | Cross-checked in [COVERAGE.md](COVERAGE.md) |

## 2. Functional Requirements (FR1–FR12)

| ID | Requirement | Priority | Phase | Status | Evidence |
|----|-------------|----------|-------|--------|----------|
| FR1 | Register and log in with role (farmer, buyer, admin) | Must | 1 | done | `server/src/routes/auth.js`, `server/tests/auth.test.js` |
| FR2 | Show price history and 7-day forecast with range | Must | 3 | done | `GET /api/prices/forecast`, `client/src/pages/Market.jsx` |
| FR3 | Alert on unusual price movement | Must | 3 | done | `ml-service/app/shock.py`, `Market.jsx` shock banner |
| FR4 | List produce and receive buyer offers | Must | 6 | done | `listings.js`, `offers.js`, `Sell.jsx`, `Offers.jsx` |
| FR5 | Verify buyers before showing them as trusted | Must | 6 | done | `adminBuyers.js`, `AdminBuyers.jsx`, `marketplace.test.js` |
| FR6 | Compare net profit across selling options | Must | 6 | done | `profit.js`, `Profit.jsx`, `Profit.test.jsx` |
| FR7 | Show nearby storage facilities | Should | 7 | done | `GET /api/storage/nearby`, `Storage.jsx` |
| FR8 | Screen leaf image and report confidence | Must | 4 | done | `POST /api/health/leaf`, `ml-service/app/routers/leaf.py`, `LeafCheck.jsx` |
| FR9 | Upload soil report, extract and confirm values | Should | 5 | done | `POST /api/health/soil/upload`, `POST /api/health/soil`, `Soil.jsx` |
| FR10 | Prepare insurance summary and redirect to PMFBY | Should | 8 | done | `insurance.js`, `Insurance.jsx` |
| FR11 | Telugu and English with voice | Should | 8 | done | `te.json`, `en.json`, `voice.js` |
| FR12 | Accept IoT sensor readings | Could | 9 | done | `iot.js`, `esp32_node.ino`, `Devices.jsx` |

## 3. Acceptance Tests (T1–T20)

| ID | Test Case | Phase | Status | Evidence |
|----|-----------|-------|--------|----------|
| T1 | Invalid phone is rejected (400) | 1, 10 | done | `server/tests/auth.test.js` |
| T2 | Wrong password gives generic error (401) | 1, 10 | done | `server/tests/auth.test.js` |
| T3 | Public registration cannot create an admin | 1, 10 | done | `server/tests/auth.test.js` |
| T4 | Unsupported crop shows not available | 3, 10 | done | `server/tests/forecast.test.js` |
| T5 | PDF uploaded as leaf image is rejected (400) | 4, 10 | done | `server/tests/leaf.test.js`, `ml-service/tests/test_leaf.py` |
| T6 | Non-leaf photo gives uncertain or unsupported | 4, 10 | done | `server/tests/leaf.test.js`, `ml-service/tests/test_leaf.py` |
| T7 | 3-year-old soil report shows re-test warning | 5, 10 | done | `server/tests/soil.test.js`, `ml-service/tests/test_soil.py` |
| T8 | OCR values are not used until confirmed | 5, 10 | done | `server/tests/soil.test.js` |
| T9 | Unverified buyer cannot post a requirement (403) | 6, 10 | done | `server/tests/marketplace.test.js` |
| T10 | Farmer cannot read another farmer's record (403) | 1, 6, 10 | done | `auth.test.js`, `leaf.test.js`, `marketplace.test.js` |
| T11 | Phone stays hidden until offer acceptance | 6, 10 | done | `server/tests/marketplace.test.js` |
| T12 | Accepted offer cannot be accepted twice (409) | 6, 10 | done | `server/tests/marketplace.test.js` |
| T13 | Profit matches manual calculation | 6, 10 | done | `server/tests/marketplace.test.js`, `Profit.test.jsx` |
| T14 | Wrong device key gives 401 | 9, 10 | done | `server/tests/iot.test.js` |
| T15 | Out-of-range sensor value gives 400 | 9, 10 | done | `server/tests/iot.test.js` |
| T16 | Insurance with missing area shows field error | 8, 10 | done | `server/tests/insurance.test.js`, `client/src/pages/Insurance.test.jsx` |
| T17 | Voice unsupported browser still allows typing | 8, 10 | done | `client/src/pages/Insurance.test.jsx` |
| T18 | ML service down shows clear message (503) | 3, 10 | done | `server/tests/forecast.test.js` |
| T19 | Telugu and English both display correctly | 0, 10 | done | `App.test.jsx`, `ResponsiveAndI18n.test.jsx` |
| T20 | Pages work at 360 px width | 0, 10 | done | `ResponsiveAndI18n.test.jsx` |

## 4. Section 15 Additional Requirements

| Item | Phase | Status | Evidence |
|------|-------|--------|----------|
| Show past seasonal prices and arrival trends before sowing (info only) | 2, 3 | done | `GET /api/prices/signals` returns `seasonalTrends` + info-only notice |
| Alert when forecast differs from today's price by configurable %; measure correctness | 3 | done | `ALERT_DIFF_PCT` + `alert_accuracy` in `train_price.py` & `forecast.py` |
| Keep old model if retrained model performs worse | 3, 11 | done | `train_crop_market` checks `avg_xgb_mae` vs `price_metrics.json` |
| Targets: pages < 3s on 4G, leaf result < 10s | 10 | pending | — |
