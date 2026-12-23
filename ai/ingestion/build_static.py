"""Static dataset, 2021-01-01 to 2026-12-01: Hugging Face archive + Agmarknet CSVs.
Run from the ai/ folder: python -m ingestion.build_static
"""
import os
from pathlib import Path
import pandas as pd
from pymongo import MongoClient, UpdateOne
from ingestion import hf_historical_import as hf

START, END = pd.Timestamp("2021-01-01"), pd.Timestamp("2026-12-01")
KEY = ["market", "commodity", "variety", "grade", "date"]


def clean(df, source):
    df = hf.normalize_columns(df)
    need = {"date", "state", "district", "market", "commodity", "min_price", "max_price", "modal_price"}
    if need - set(df.columns):
        raise SystemExit(f"{source}: missing columns {need - set(df.columns)}; found {list(df.columns)}")
    df["state"] = df["state"].astype(str).str.strip().str.lower().map(hf.STATE_MAP)
    df["commodity"] = df["commodity"].astype(str).str.strip().str.lower().map(hf.CROP_MAP)
    # Archive dates are ISO; Agmarknet CSV dates are day-first
    df["date"] = pd.to_datetime(df["date"], errors="coerce", dayfirst=source != "archive")
    for c in ["min_price", "max_price", "modal_price"]:
        df[c] = pd.to_numeric(df[c].astype(str).str.replace(",", ""), errors="coerce")
    for c, default in [("variety", "Standard"), ("grade", "FAQ")]:
        df[c] = df[c].fillna(default).astype(str).str.strip() if c in df else default
    df = df.dropna(subset=["state", "commodity", "date", "district", "market"])
    df = df[df.date.between(START, END) & (df.min_price > 0)
            & (df.min_price <= df.modal_price) & (df.modal_price <= df.max_price)]
    df["source"] = source
    return df[KEY + ["state", "district", "min_price", "max_price", "modal_price", "source"]]


frames = [clean(pd.read_parquet(hf.download_year_parquet(y)), "archive") for y in hf.YEARS]
for f in sorted(Path("data/raw/agmarknet").glob("*.csv")):
    frames.append(clean(pd.read_csv(f), f.name))
data = pd.concat(frames, ignore_index=True).drop_duplicates(subset=KEY)
data.to_csv("data/processed/static_2021_2026.csv", index=False)

prices = MongoClient(os.environ["MONGODB_URI"])["agrimarket"]["prices"]
ops = []
for r in data.to_dict("records"):
    cls = "COMMUNITY_HISTORICAL" if r["source"] == "archive" else "OFFICIAL_CSV"
    doc = {"date": r["date"].to_pydatetime(), "market": r["market"], "commodity": r["commodity"],
           "variety": r["variety"], "grade": r["grade"], "state": r["state"], "district": r["district"],
           "normalizedCommodity": r["commodity"], "minPrice": r["min_price"], "maxPrice": r["max_price"],
           "modalPrice": r["modal_price"], "priceUnit": "INR/quintal", "source": r["source"],
           "classification": cls, "sourceClassification": cls}
    ops.append(UpdateOne({k: doc[k] for k in KEY}, {"$setOnInsert": doc}, upsert=True))
for i in range(0, len(ops), 2000):
    prices.bulk_write(ops[i:i + 2000], ordered=False)

# Show which months are still missing, so gaps are never hidden
months = data.date.dt.to_period("M")
for (state, crop), g in data.groupby(["state", "commodity"]):
    missing = pd.period_range(START, END, freq="M").difference(months[g.index].unique())
    print(state, crop, len(g), "rows | missing months:", [str(m) for m in missing] or "none")
