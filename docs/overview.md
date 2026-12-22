# AgriMarket Intelligence AI — Project Overview (Chapters 1, 2, 4)

## 1. Abstract
AgriMarket Intelligence AI is a bilingual (Telugu and English) smart-agriculture web platform that helps farmers make informed decisions on crop pricing, direct selling, net profit, harvesting/preservation/storage, crop health, and crop insurance preparation.

The platform forecasts mandi prices for the next 7 days with an uncertainty range, analyses supply and demand signals, and raises price-shock alerts with SHAP-based explanations. It connects farmers with verified industry buyers, compares net profit between direct and intermediary selling, recommends preservation methods, locates nearby storage facilities, screens leaf images combined with soil-test values and optional IoT readings, and prepares PMFBY crop insurance details before redirecting to the official portal.

## 2. Scope (Version 1)
Starting crops: **tomato, onion, chilli, paddy, maize** in selected Andhra Pradesh mandis.

| In Scope (v1) | Out of Scope (v1) |
|---------------|-------------------|
| 7-day price forecast with uncertainty range and alerts | Guaranteed price or income |
| Buyer listing, enquiry, and offer flow | Online payment and logistics booking |
| Leaf screening and soil-based hints | Confirmed laboratory diagnosis |
| Insurance form preparation and redirect to PMFBY | Submitting claims inside the government portal |
| Optional one-field IoT demo (ESP32) | Large-scale sensor deployment |
| No Aadhaar or bank details collected | — |

## 3. Users
- **Farmer**: View forecasts, list produce, answer offers, compare profit, upload leaf/soil data, draft insurance, manage own IoT devices.
- **Industry Buyer**: Register company, get verified by admin, post crop requirements, send offers.
- **Administrator**: Verify buyers, manage crops/markets/storage/guidance/rules, review reports, view monitoring and audit logs.

## 4. Problem Statement & Objectives
Traditional price portals only show historical/current prices without uncertainty ranges, net-income calculations after transport/commission/fees, early shock warnings, direct verified buyer connections, storage guidance, or integrated crop health support in Telugu.

**Objectives**:
1. Predict crop prices for 7 days with uncertainty and analyse supply/demand.
2. Provide a direct farmer-to-industry marketplace with verified contacts.
3. Recommend harvesting, preservation, and storage methods.
4. Compare net profit from direct and intermediary selling.
5. Screen leaf images and relate symptoms to soil and water data.
6. Assist with crop insurance preparation (redirecting to official PMFBY portal).
7. Protect user data and provide Telugu and English voice support.
