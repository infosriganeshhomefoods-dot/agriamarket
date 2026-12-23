# Deep Learning Implementation Roadmap

1. **Phase 1 (Complete):** Repository, RTX 3050 (4 GB VRAM, Driver 566.07, CUDA 12.7), Python 3.13.8, MongoDB Atlas, and 5-year data audit.
2. **Phase 2 (Next):** Create `ai/.venv` with PyTorch CUDA (`cu124`/`cu126`), `lightning`, `pytorch-forecasting`, `neuralforecast`, `torch-geometric`, `optuna`, `mlflow`, `pandera`; implement `ai/check_gpu.py`, `ai/check_mongodb.py`, `ai/requirements-research.txt`, `ai/configs/laptop_gpu.yaml`.
3. **Phase 3:** Leakage-safe feature engineering (`7/15/30`-day horizons, chronological train/val/test splits).
4. **Phase 4:** Baselines (`Persistence`, `Seasonal Naive`, `LightGBM`, `XGBoost`).
5. **Phase 5–7:** Sequential laptop-optimized (`FP16`, batch `1–4`) training of `N-HiTS`, `TFT`, `PatchTST`, `DeepAR`, `Graph WaveNet`, and `TFT + Graph WaveNet` hybrid.
6. **Phase 8–9:** MLflow experiment tracking, rolling-origin backtesting (`MAE`, `RMSE`, `MASE`, `sMAPE`, `Pinball`, `Coverage`), SHAP explainability.
7. **Phase 10–12:** MongoDB Atlas (`forecasts`, `model_registry`, `model_evaluations`, `data_quality`, `experiment_metadata`), FastAPI serving endpoints, and Power BI refresh integration.
