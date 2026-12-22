import json
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.sort_values("date").copy()
    df["date_dt"] = pd.to_datetime(df["date"])
    df["month"] = df["date_dt"].dt.month
    df["weekday"] = df["date_dt"].dt.weekday
    df["lag_1"] = df["modalPrice"].shift(1)
    df["lag_3"] = df["modalPrice"].shift(3)
    df["lag_7"] = df["modalPrice"].shift(7)
    df["rolling_mean_3"] = df["modalPrice"].shift(1).rolling(3).mean()
    df["rolling_std_3"] = df["modalPrice"].shift(1).rolling(3).std().fillna(0.0)
    df["arrivals_lag_1"] = df["arrivals"].shift(1)
    df["rain_lag_1"] = df["rainfallMm"].shift(1).fillna(0.0)
    return df.dropna().reset_index(drop=True)


def walk_forward_evaluate(df: pd.DataFrame, crop: str = "chilli") -> dict:
    sub = df[df["commodity"] == crop].copy()
    feat = build_features(sub)
    if len(feat) < 5:
        raise ValueError(f"Not enough rows after lag features for {crop}: {len(feat)}")

    feature_cols = [
        "lag_1",
        "lag_3",
        "lag_7",
        "rolling_mean_3",
        "rolling_std_3",
        "arrivals_lag_1",
        "rain_lag_1",
        "month",
        "weekday",
    ]

    naive_preds, rf_preds, gb_preds, gb_low, gb_high, actuals = [], [], [], [], [], []
    start_idx = max(3, len(feat) // 2)

    for i in range(start_idx, len(feat)):
        train = feat.iloc[:i]
        test = feat.iloc[i : i + 1]
        X_tr, y_tr = train[feature_cols], train["modalPrice"]
        X_te, y_te = test[feature_cols], float(test["modalPrice"].iloc[0])

        naive_preds.append(float(test["lag_1"].iloc[0]))

        rf = RandomForestRegressor(n_estimators=50, random_state=42)
        rf.fit(X_tr, y_tr)
        rf_preds.append(float(rf.predict(X_te)[0]))

        gb_mid = GradientBoostingRegressor(random_state=42)
        gb_mid.fit(X_tr, y_tr)
        gb_preds.append(float(gb_mid.predict(X_te)[0]))

        gb_q10 = GradientBoostingRegressor(loss="quantile", alpha=0.1, random_state=42)
        gb_q90 = GradientBoostingRegressor(loss="quantile", alpha=0.9, random_state=42)
        gb_q10.fit(X_tr, y_tr)
        gb_q90.fit(X_tr, y_tr)
        gb_low.append(float(gb_q10.predict(X_te)[0]))
        gb_high.append(float(gb_q90.predict(X_te)[0]))

        actuals.append(y_te)

    y_true = np.array(actuals)
    inside = np.logical_and(y_true >= np.array(gb_low), y_true <= np.array(gb_high))

    return {
        "crop": crop,
        "dataset_label": str(sub["source"].iloc[0]) if "source" in sub.columns else "DEMO",
        "walk_forward_steps": len(actuals),
        "models": {
            "naive_last_value": {
                "mae": round(float(mean_absolute_error(y_true, naive_preds)), 2),
                "rmse": round(float(root_mean_squared_error(y_true, naive_preds)), 2),
            },
            "random_forest": {
                "mae": round(float(mean_absolute_error(y_true, rf_preds)), 2),
                "rmse": round(float(root_mean_squared_error(y_true, rf_preds)), 2),
            },
            "gradient_boosting_quantile": {
                "mae": round(float(mean_absolute_error(y_true, gb_preds)), 2),
                "rmse": round(float(root_mean_squared_error(y_true, gb_preds)), 2),
                "interval_coverage": round(float(np.mean(inside)), 2),
            },
        },
    }


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[2]
    clean_csv = root / "data" / "clean" / "merged_prices.csv"
    df = pd.read_csv(clean_csv)
    results = walk_forward_evaluate(df, crop="chilli")
    out_path = root / "ml-service" / "models" / "price_metrics.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(json.dumps(results, indent=2))
