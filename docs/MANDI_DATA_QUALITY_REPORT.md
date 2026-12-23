# Mandi Data Quality Report

**Project:** AgriMarket Intelligence AI 2.0  
**Scope:** Validation, Normalization, Deduplication, and Provenance Auditing for India Mandi API (`SECONDARY_API`)  

---

## 1. Commodity Normalization

Implemented in `normalizeTargetCommodity` (`backend/src/services/indiaMandiApi.js`):
- `Tomato` -> `tomato`
- `Onion` -> `onion`
- `Dry Chilli` / `Dry Chillies` -> `dry_chillies`
- `Paddy` / `Paddy Common` / `Paddy(Dhan)(Common)` -> `paddy`
- `Maize` / `Corn` -> `maize`

Original `commodity` and `variety` strings from the provider are preserved alongside `normalizedCommodity` so distinct varieties are never merged improperly.

---

## 2. Record Validation Rules

Implemented in `validateAndNormalizeRow`:
1. **Required Fields:** Must include valid `state` (`Andhra Pradesh`), `district`, `market`, `commodity`, and `date`.
2. **Numeric Price Checks:** `minPrice`, `maxPrice`, and `modalPrice` must be finite positive numbers (`> 0`).
3. **Price Consistency:** Enforces `minPrice <= modalPrice <= maxPrice`.
4. **Missing Arrivals Handling:** When the provider omits arrival quantities (`api.dharun.dev/v1/mandi` does not return an arrivals field), `arrivalQuantity` is stored as `null` and `arrivalUnit` as `null`—never coerced to `0`.

---

## 3. Deduplication & Provenance Protection

- **Deduplication Key:** `(sourceName, market, commodity, variety, grade, arrivalDate)`.
- **Official Data Protection:** `runIndiaMandiSync` checks existing records before upsert and never overwrites `OFFICIAL_API` or `OFFICIAL_CSV` records with `SECONDARY_API` rows.
- **30-Day Rolling Window Limitation:** `https://api.dharun.dev/v1/mandi` only serves market observations within the last 30 days. It is **not** a 5-year historical archive and is not used to claim multi-year historical coverage.

---

## 4. Observed Live Sync Quality Metrics

From live verification against MongoDB Atlas (`2026-12-23`):
- **Fetched Andhra Pradesh rows:** `49`
- **Target crop rows matched:** `25`
- **Upserted (`SECONDARY_API`):** `25`
- **Rejected invalid rows:** `0`
- **Pre-existing records untouched (`OFFICIAL_CSV` + `DEMO`):** `181`
