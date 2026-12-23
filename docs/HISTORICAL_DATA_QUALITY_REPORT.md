# Historical Data Quality Report

**Project:** AgriMarket Intelligence AI 2.0  
**Pipeline:** `ai/ingestion/hf_historical_import.py` & `ai/ingestion/hf_mongo_import.py`

---

## 1. Schema Inspection

The Hugging Face yearly Parquet files contain 11 columns:
- `State` (`object`), `District` (`object`), `Market` (`object`)
- `Commodity` (`object`), `Variety` (`object`), `Grade` (`object`)
- `Arrival_Date` (`object`), `Min_Price` (`float64`), `Max_Price` (`float64`), `Modal_Price` (`float64`)
- `Commodity_Code` (`int64`)
- **Missing Column:** No `Arrivals` / arrival quantity column exists in the dataset (`arrivalQuantity` is stored as `null`).

---

## 2. Validation & Cleaning Results

| Check | Outcome | Count |
| :--- | :--- | ---: |
| Invalid or unparseable dates | Checked | `0` |
| Non-positive or inconsistent prices (`min > modal` or `modal > max`) | Rejected | `433` |
| Exact duplicates on `(state, district, market, crop, variety, grade, date)` | Deduplicated | `0` |
| Validated clean rows exported | Preserved | `165,891` |

---

## 3. Crop Alias Normalization

- `Tomato` -> `tomato`
- `Onion` -> `onion`
- `Dry Chillies` / `Dry Chilli` / `Chilli` -> `chilli`
- `Paddy` / `Paddy (Common)` / `Paddy (Dhan)(Common)` / `Paddy (Dhan)(Basmati)` -> `paddy`
- `Maize` / `Corn` -> `maize`

---

## 4. Non-Destructive Import Guarantee

`ai/ingestion/hf_mongo_import.py` uses MongoDB `$setOnInsert` upserts keyed by `{ market, commodity, variety, grade, date }`, guaranteeing that existing `OFFICIAL_CSV` (`161`), `SECONDARY_API` (`32`), and `DEMO` (`20`) documents are never overwritten.
