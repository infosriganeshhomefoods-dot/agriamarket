from pathlib import Path
from ingestion.source_registry import DataCategory
from preprocessing.clean_prices import audit_weather_csv, clean_price_records


def test_rejects_invalid_dates_missing_negative_and_inconsistent_prices():
    rows = [
        {"market": "Guntur", "commodity": "chilli", "arrival_date": "bad-date", "min_price": 1000, "modal_price": 1200, "max_price": 1300, "_classification": "OFFICIAL_CSV"},
        {"market": "Guntur", "commodity": "chilli", "arrival_date": "2026-01-01", "min_price": None, "modal_price": 1200, "max_price": 1300, "_classification": "OFFICIAL_CSV"},
        {"market": "Guntur", "commodity": "chilli", "arrival_date": "2026-01-02", "min_price": -10, "modal_price": 1200, "max_price": 1300, "_classification": "OFFICIAL_CSV"},
        {"market": "Guntur", "commodity": "chilli", "arrival_date": "2026-01-03", "min_price": 1500, "modal_price": 1200, "max_price": 1600, "_classification": "OFFICIAL_CSV"},
        {"market": "Guntur", "commodity": "chilli", "arrival_date": "2026-01-04", "min_price": 1000, "modal_price": 1200, "max_price": 1300, "price_unit": "usd/ton", "_classification": "OFFICIAL_CSV"},
    ]
    res = clean_price_records(rows)
    assert len(res["official_records"]) == 0
    assert len(res["rejected"]) == 5


def test_normalizes_crops_mandis_units_deduplicates_and_separates_demo():
    rows = [
        {
            "state": "Andhra Pradesh",
            "district": "Guntur",
            "market": "Guntur Mirchi Yard",
            "commodity": "Dry Chillies",
            "arrival_date": "2024-02-01",
            "min_price": 140,
            "modal_price": 150,
            "max_price": 160,
            "price_unit": "rs/kg",
            "_classification": DataCategory.OFFICIAL_CSV.value,
            "_source": "agmarknet_csv",
            "_batch_id": "b1",
        },
        {
            "state": "Andhra Pradesh",
            "district": "Guntur",
            "market": "Guntur",
            "commodity": "chilli",
            "arrival_date": "2024-02-01",
            "min_price": 14000,
            "modal_price": 15000,
            "max_price": 16000,
            "price_unit": "rs/quintal",
            "_classification": DataCategory.OFFICIAL_CSV.value,
            "_source": "agmarknet_csv",
            "_batch_id": "b1",
        },
        {
            "state": "Andhra Pradesh",
            "district": "Annamayya",
            "market": "Madanapalli",
            "commodity": "Paddy(Dhan)(Common)",
            "arrival_date": "2026-12-17",
            "min_price": 2100,
            "modal_price": 2200,
            "max_price": 2300,
            "_classification": DataCategory.DEMO.value,
            "_source": "DEMO",
            "_batch_id": "demo",
        },
    ]
    res = clean_price_records(rows)
    assert len(res["official_records"]) == 1
    assert len(res["official_duplicates"]) == 1
    assert len(res["demo_records"]) == 1

    off = res["official_records"][0]
    assert off["commodity"] == "chilli"
    assert off["market"] == "Guntur"
    assert off["modal_price"] == 15000.0
    assert off["price_unit"] == "INR/quintal"
    assert off["arrivals"] is None
    assert off["source"] == "agmarknet_csv"
    assert off["batch_id"] == "b1"

    demo = res["demo_records"][0]
    assert demo["market"] == "Madanapalle"
    assert demo["commodity"] == "paddy"


def test_weather_five_year_completeness():
    weather_csv = Path(__file__).resolve().parents[1] / "data" / "interim" / "weather_ap_5yr.csv"
    audit = audit_weather_csv(weather_csv)
    assert audit["total_rows"] == 14768
    assert audit["total_duplicates"] == 0
    assert len(audit["districts"]) == 8
    for d in audit["districts"]:
        assert d["rows"] == 1846
        assert d["missing_dates"] == 0
        assert d["nulls"] == 0
        assert d["temp_inconsistent"] == 0
        assert d["negative_rain"] == 0
