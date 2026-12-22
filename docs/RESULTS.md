# Experimental Results (Chapter 25)

> [!IMPORTANT]
> Per project rules, accuracy, MAE, RMSE, and coverage values for production models must be filled **only** after running training and evaluation on your real AGMARKNET and leaf/field-photo datasets.

## 1. Automated Verification Results (Verified in Local CI)
- **Server (`server/`)**: 11/11 Jest test suites passed (`37 passed, 37 total`), ESLint `0` errors.
- **Client (`client/`)**: 9/9 Vitest test files passed (`10 passed, 10 total`), ESLint `0` errors, Vite production build succeeded.
- **ML Service (`ml-service/`)**: 12/12 pytest tests passed, `ruff` `0` errors (walk-forward training/inference verified on a 90-day `DEMO` series).

## 2. Price Forecasting Results (Fill After Real AGMARKNET Run)
Data Period: `__________` | Crops: `__________` | Markets: `__________`

| Model | MAE | RMSE | Coverage (10–90%) |
|-------|-----|------|-------------------|
| Naive baseline | | | Not applicable |
| ARIMA | | | |
| Random Forest | | | |
| XGBoost | | | Not applicable |
| LightGBM quantile | | | |
| LSTM | | | |

## 3. Leaf Disease Classifier Results (Fill After Colab GPU Run)
Dataset: `__________` | Field Photos Count: `__________`

| Leaf Model Measure | Test Set | Field Photos |
|--------------------|----------|--------------|
| Accuracy | | |
| Macro F1 score | | |
