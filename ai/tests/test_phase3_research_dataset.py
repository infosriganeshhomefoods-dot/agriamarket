import sys
from pathlib import Path
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from ai.research.build_research_dataset import OUT_PARQUET, build_features_for_group


def test_chronological_splits_and_no_leakage():
    df = pd.read_parquet(OUT_PARQUET)
    assert len(df) > 10000
    assert set(df["split"].unique()) == {"train", "val", "test"}

    tr_max = df[df["split"] == "train"]["date"].max()
    va_min = df[df["split"] == "val"]["date"].min()
    va_max = df[df["split"] == "val"]["date"].max()
    te_min = df[df["split"] == "test"]["date"].min()
    assert tr_max < va_min
    assert va_max < te_min
    assert df["arrival_quantity"].isna().all()
    assert (df["source_classification"] == "COMMUNITY_HISTORICAL").all()


def test_future_perturbation_does_not_leak_into_past_features():
    base = pd.DataFrame({
        "date": pd.date_range("2024-01-01", periods=40, freq="D"),
        "state": ["Andhra Pradesh"] * 40,
        "crop": ["tomato"] * 40,
        "min_price": [1800.0] * 40,
        "max_price": [2200.0] * 40,
        "modal_price": [2000.0 + i * 10 for i in range(40)],
        "temp_max": [30.0] * 40,
        "temp_min": [20.0] * 40,
        "rain_mm": [0.0] * 40,
    })
    perturbed = base.copy()
    perturbed.loc[35:, "modal_price"] = 99999.0

    f1 = build_features_for_group(base)
    f2 = build_features_for_group(perturbed)

    cols = ["price_lag_1", "price_lag_7", "rolling_mean_7", "rolling_std_7", "rain_rolling_7"]
    pd.testing.assert_frame_equal(f1.iloc[:35][cols], f2.iloc[:35][cols])
