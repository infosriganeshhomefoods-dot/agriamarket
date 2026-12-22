from pathlib import Path
from training.clean_and_merge import clean_and_merge


def test_clean_and_merge_deduplicates_and_rejects_bad_rows(tmp_path: Path):
    price_csv = tmp_path / "prices.csv"
    weather_csv = tmp_path / "weather.csv"
    out_csv = tmp_path / "clean.csv"

    price_csv.write_text(
        "date,state,district,market,commodity,variety,minPrice,maxPrice,modalPrice,arrivals,source\n"
        "2026-12-01,AP,Guntur,Guntur,Dry Chillies,Teja,14000,15000,14500,100,DEMO\n"
        "2026-12-01,AP,Guntur,Guntur,chilli,Teja,14000,15000,14500,100,DEMO\n"
        "2026-12-02,AP,Guntur,Guntur,chilli,Teja,-1,15000,14500,100,DEMO\n",
        encoding="utf-8",
    )
    weather_csv.write_text(
        "date,district,rainfallMm,tempMin,tempMax,source\n"
        "2026-12-01,Guntur,2.5,20,31,DEMO\n",
        encoding="utf-8",
    )

    summary = clean_and_merge(price_csv, weather_csv, out_csv)
    assert summary["raw_rows"] == 3
    assert summary["rejected_rows"] == 1
    assert summary["duplicates_removed"] == 1
    assert summary["clean_rows"] == 1
    assert summary["crops"] == ["chilli"]
