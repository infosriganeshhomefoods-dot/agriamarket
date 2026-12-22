import pandas as pd
from training.train_price_models import build_features, walk_forward_evaluate


def test_walk_forward_evaluation_produces_metrics():
    rows = [
        {
            "date": f"2026-12-{i + 1:02d}",
            "commodity": "chilli",
            "modalPrice": 14500 + i * 60,
            "arrivals": 1100 - i * 5,
            "rainfallMm": 0.0,
            "source": "DEMO",
        }
        for i in range(18)
    ]
    df = pd.DataFrame(rows)
    feat = build_features(df)
    # Verify lag_1 strictly equals previous day's modalPrice (no future leakage)
    assert feat["lag_1"].iloc[0] == df["modalPrice"].iloc[6]

    metrics = walk_forward_evaluate(df, crop="chilli")
    assert metrics["walk_forward_steps"] > 0
    assert "naive_last_value" in metrics["models"]
    assert "random_forest" in metrics["models"]
    assert "gradient_boosting_quantile" in metrics["models"]
