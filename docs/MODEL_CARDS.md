# Model Cards (Section 13)

## 1. Mandi Price Forecast & Shock Detection
- **Task**: 7-day modal price forecasting (horizons `h=1..7`) with 10th–90th percentile uncertainty range and price-shock anomaly detection.
- **Models**: XGBoost Regressor (point forecast), LightGBM Quantile Regressors (`alpha=0.1, 0.5, 0.9`), Isolation Forest (`contamination=0.03`), SHAP `TreeExplainer`. Baselines compared: Naive, ARIMA, Random Forest, optional LSTM.
- **Crops & Scope**: Tomato, Onion, Chilli, Paddy, Maize in selected Andhra Pradesh mandis.
- **Data Period**: Pending real historical AGMARKNET CSV ingestion (verified in CI on a 90-day `DEMO` series).
- **Limitations**: Forecasts cannot predict sudden policy bans, export restrictions, or extreme weather shocks not yet reflected in recent arrivals/rainfall. Forecasts are presented with an uncertainty band and are never guaranteed.

## 2. Leaf Disease & Nutrient Deficiency Classifier
- **Task**: Screening leaf photos for common crop diseases/deficiencies + `"not_a_supported_leaf"` rejection class.
- **Architecture**: `EfficientNetB0` (ImageNet transfer learning + fine-tuning last 30 layers), input `224x224` RGB, confidence threshold `0.70`.
- **Training & Evaluation**: Implemented in `ml-service/notebooks/leaf_training_colab.ipynb` and `ml-service/training/train_leaf.py`; requires GPU training on licensed/field dataset before live inference.
- **Limitations**: Controlled lab photos (e.g., PlantVillage) perform worse on real field lighting/backgrounds; results below `0.70` return `uncertain` and advise contacting an agriculture officer. Not a confirmed lab diagnosis.
