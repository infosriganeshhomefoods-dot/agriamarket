import pandas as pd
import pytest

from training.clean_prices import clean_prices
from training.merge_weather import merge_weather


def test_clean_prices_dedup_units_and_invalid_rows():
    raw = pd.DataFrame(
        [
            {
                "date": "01/12/2025",
                "market": "madanapalle",
                "commodity": "tomato",
                "variety": "Local",
                "min_price": 18,
                "max_price": 24,
                "modal_price": 20,
                "unit": "kg",
                "arrivals": 120,
                "source": "DEMO",
            },
            {
                # Duplicate row (same date, market, commodity, variety)
                "date": "01/12/2025",
                "market": "Madanapalle",
                "commodity": "Tomato",
                "variety": "Local",
                "min_price": 1800,
                "max_price": 2400,
                "modal_price": 2000,
                "unit": "quintal",
                "arrivals": 120,
                "source": "DEMO",
            },
            {
                # Zero price must be removed and logged
                "date": "02/12/2025",
                "market": "Madanapalle",
                "commodity": "Tomato",
                "variety": "Local",
                "min_price": 0,
                "max_price": 0,
                "modal_price": 0,
                "unit": "quintal",
                "arrivals": 50,
                "source": "DEMO",
            },
            {
                # Unsupported crop must be rejected
                "date": "02/12/2025",
                "market": "Guntur",
                "commodity": "UnknownCrop",
                "variety": "Other",
                "min_price": 1000,
                "max_price": 1200,
                "modal_price": 1100,
                "unit": "quintal",
                "arrivals": 10,
                "source": "DEMO",
            },
        ]
    )

    cleaned, summary = clean_prices(raw)
    assert summary["total_rows"] == 4
    assert summary["kept_rows"] == 1
    assert summary["duplicates_dropped"] == 1
    assert summary["rejected_rows"] == 2
    assert cleaned.iloc[0]["modal_price"] == 2000.0
    assert cleaned.iloc[0]["commodity"] == "Tomato"
    assert cleaned.iloc[0]["market"] == "Madanapalle"


def test_clean_prices_missing_required_columns():
    bad = pd.DataFrame([{"foo": 1}])
    with pytest.raises(ValueError, match="Missing required columns"):
        clean_prices(bad)


def test_merge_weather():
    prices = pd.DataFrame(
        [
            {"date": "2025-12-01", "district": "Guntur", "market": "Guntur", "commodity": "Chilli", "modal_price": 14000}
        ]
    )
    weather = pd.DataFrame(
        [
            {"date": "2025-12-01", "district": "Guntur", "rainfall_mm": 4.2, "temp_min": 20.0, "temp_max": 30.0}
        ]
    )
    merged = merge_weather(prices, weather)
    assert float(merged.iloc[0]["rainfall_mm"]) == 4.2
