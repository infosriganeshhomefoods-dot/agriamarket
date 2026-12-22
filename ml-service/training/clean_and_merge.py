from pathlib import Path
import pandas as pd

REQUIRED_PRICE_COLS = {
    "date",
    "state",
    "district",
    "market",
    "commodity",
    "variety",
    "minPrice",
    "maxPrice",
    "modalPrice",
    "arrivals",
    "source",
}

CROP_ALIASES = {
    "dry chillies": "chilli",
    "chillies": "chilli",
    "chilli": "chilli",
    "tomato": "tomato",
    "onion": "onion",
    "paddy(dhan)(common)": "paddy",
    "paddy": "paddy",
    "maize": "maize",
}


def clean_and_merge(price_csv: Path, weather_csv: Path, output_csv: Path) -> dict:
    prices = pd.read_csv(price_csv)
    missing_cols = REQUIRED_PRICE_COLS - set(prices.columns)
    if missing_cols:
        raise ValueError(f"Missing required columns: {sorted(missing_cols)}")

    raw_rows = len(prices)
    prices["commodity"] = (
        prices["commodity"].astype(str).str.strip().str.lower().replace(CROP_ALIASES)
    )
    prices["market"] = prices["market"].astype(str).str.strip()
    prices["district"] = prices["district"].astype(str).str.strip()
    prices["variety"] = prices["variety"].fillna("Standard").astype(str).str.strip()
    prices["date"] = pd.to_datetime(prices["date"], errors="coerce").dt.strftime("%Y-%m-%d")

    valid_mask = (
        prices["date"].notna()
        & (prices["modalPrice"] > 0)
        & (prices["minPrice"] > 0)
        & (prices["maxPrice"] > 0)
        & (prices["arrivals"] >= 0)
    )
    rejected_rows = int((~valid_mask).sum())
    cleaned = prices[valid_mask].copy()

    before_dedup = len(cleaned)
    cleaned = cleaned.drop_duplicates(subset=["market", "commodity", "variety", "date"])
    duplicates_removed = before_dedup - len(cleaned)

    weather = pd.read_csv(weather_csv)
    weather["date"] = pd.to_datetime(weather["date"], errors="coerce").dt.strftime("%Y-%m-%d")
    weather["district"] = weather["district"].astype(str).str.strip()
    weather = weather.drop_duplicates(subset=["district", "date"])

    merged = cleaned.merge(
        weather[["date", "district", "rainfallMm", "tempMin", "tempMax"]],
        on=["date", "district"],
        how="left",
    )
    merged["rainfallMm"] = merged["rainfallMm"].fillna(0.0)

    output_csv.parent.mkdir(parents=True, exist_ok=True)
    merged.to_csv(output_csv, index=False)

    return {
        "raw_rows": raw_rows,
        "rejected_rows": rejected_rows,
        "duplicates_removed": duplicates_removed,
        "clean_rows": len(merged),
        "crops": sorted(merged["commodity"].unique().tolist()),
    }


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[2]
    summary = clean_and_merge(
        root / "data" / "raw" / "agmarknet_demo.csv",
        root / "data" / "raw" / "weather_demo.csv",
        root / "data" / "clean" / "merged_prices.csv",
    )
    print("Data Quality Summary:", summary)
