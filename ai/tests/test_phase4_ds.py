from pathlib import Path
import pandas as pd
from eda.crop_analysis import analyze_crops
from eda.mandi_analysis import analyze_mandis
from eda.correlation_analysis import analyze_correlations
from features.feature_validation import enforce_cutoff, validate_no_future_leakage
from features.market_features import add_market_features
from features.price_features import build_price_features
from features.temporal_features import add_temporal_features
from features.weather_features import build_weather_features
from features.weather_market_join import join_weather_and_market


def test_weather_features_no_future_leakage_and_cutoff():
    weather_csv = Path(__file__).resolve().parents[1] / "data" / "interim" / "weather_ap_5yr.csv"
    df = pd.read_csv(weather_csv).head(100)
    feat = add_temporal_features(build_weather_features(df))
    assert validate_no_future_leakage(feat, "district", "date", "temp_max", "temp_max_lag_1")
    assert validate_no_future_leakage(feat, "district", "date", "rainfall_mm", "rain_lag_1")

    cut = enforce_cutoff(feat, "date", "2021-12-20")
    assert cut["date"].max() <= "2021-12-20"


def test_market_eda_rejects_demo_and_returns_unavailable():
    demo_df = pd.DataFrame([{"commodity": "chilli", "modal_price": 15000, "classification": "DEMO"}])
    assert analyze_crops(demo_df)["status"] == "data_not_available"
    assert analyze_mandis(demo_df)["status"] == "data_not_available"
    assert analyze_correlations(demo_df)["status"] == "data_not_available"


def test_price_features_and_weather_join_strictly_official():
    dates = pd.date_range("2024-01-01", periods=35, freq="D").strftime("%Y-%m-%d")
    rows = [
        {
            "district": "Guntur",
            "market": "Guntur",
            "commodity": "chilli",
            "arrival_date": dt,
            "modal_price": 15000 + i * 25,
            "classification": "OFFICIAL_CSV",
            "source": "agmarknet_csv",
        }
        for i, dt in enumerate(dates)
    ]
    rows.append(
        {
            "district": "Guntur",
            "market": "Guntur",
            "commodity": "chilli",
            "arrival_date": "2024-02-10",
            "modal_price": 99999,
            "classification": "DEMO",
            "source": "DEMO",
        }
    )
    price_df = pd.DataFrame(rows)
    pf = add_market_features(build_price_features(price_df))
    assert len(pf) == 35  # DEMO row excluded
    assert validate_no_future_leakage(pf, "market", "arrival_date", "modal_price", "price_lag_1")

    weather_csv = Path(__file__).resolve().parents[1] / "data" / "interim" / "weather_ap_5yr.csv"
    w_df = pd.read_csv(weather_csv)
    joined = join_weather_and_market(pf, w_df)
    assert len(joined) == 35
    assert joined["temp_max"].notna().all()
    assert (joined["weather_classification"] == "LIVE_WEATHER").all()
