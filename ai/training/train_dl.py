"""Train NHITS, PatchTST and TFT on MongoDB mandi prices and publish the best forecast."""
import os
from datetime import datetime, timezone
import numpy as np
import pandas as pd
from pymongo import MongoClient
from neuralforecast import NeuralForecast
from neuralforecast.models import NHITS, PatchTST, TFT
from neuralforecast.losses.pytorch import MQLoss

H = 35  # 2 Dec 2026 to 5 Jan 2027
STATIC_END = datetime(2026, 12, 1)
DENSE_END = os.getenv("DENSE_END", "2026-04-20")  # use 2026-12-01 once the gap is filled
db = MongoClient(os.environ["MONGODB_URI"])["agrimarket"]

rows = db.prices.find({"classification": {"$ne": "DEMO"}, "date": {"$lte": STATIC_END}},
    {"_id": 0, "date": 1, "state": 1, "commodity": 1, "normalizedCommodity": 1, "modalPrice": 1})
raw = pd.DataFrame(rows)
raw["crop"] = raw.get("normalizedCommodity", raw["commodity"]).fillna(raw["commodity"])
raw["ds"] = pd.to_datetime(raw["date"]).dt.normalize()
raw["unique_id"] = raw["state"] + "|" + raw["crop"]
daily = raw.groupby(["unique_id", "ds"])["modalPrice"].median().rename("y")

parts = []
for uid, s in daily.groupby(level=0):
    s = s.droplevel(0)
    s = s.reindex(pd.date_range(s.index.min(), s.index.max(), freq="D"))
    if s.count() < 400:
        print("skip (too little data):", uid)
        continue
    parts.append(pd.DataFrame({"unique_id": uid, "ds": s.index, "y": s.ffill().values,
                               "available_mask": s.notna().astype(int).values}))
df = pd.concat(parts, ignore_index=True)

def models():
    kw = dict(h=H, input_size=112, loss=MQLoss(level=[80]), max_steps=800,
              scaler_type="robust", random_seed=42)
    return [NHITS(**kw), PatchTST(**kw), TFT(**kw)]

# Backtest on 12 unseen 35-day windows, scoring only days with real prices
dense = df[df.ds <= DENSE_END]
cv = NeuralForecast(models(), freq="D").cross_validation(dense, n_windows=12, step_size=H).reset_index()
cv = cv.merge(dense[["unique_id", "ds", "available_mask"]], on=["unique_id", "ds"])
last = dense[["unique_id", "ds", "y"]].rename(columns={"ds": "cutoff", "y": "naive"})
cv = cv.merge(last, on=["unique_id", "cutoff"])
cv = cv[cv.available_mask == 1]

nf = NeuralForecast(models(), freq="D")
nf.fit(df)
pred = nf.predict().reset_index()

for uid, g in cv.groupby("unique_id"):
    mae = {m: float(np.abs(g.y - g[f"{m}-median"]).mean()) for m in ["NHITS", "PatchTST", "TFT"]}
    mae["Naive"] = float(np.abs(g.y - g.naive).mean())
    best = min(mae, key=mae.get)
    hist = df[df.unique_id == uid]
    fresh = int(hist.tail(60).available_mask.sum()) >= 20
    days, coverage = [], None
    if best != "Naive" and fresh:
        lo, mid, hi = f"{best}-lo-80", f"{best}-median", f"{best}-hi-80"
        coverage = float(((g.y >= g[lo]) & (g.y <= g[hi])).mean())
        days = [{"date": r["ds"].strftime("%Y-%m-%d"), "low": float(r[lo]),
                 "mid": float(r[mid]), "high": float(r[hi])}
                for _, r in pred[pred.unique_id == uid].iterrows()]
    state, crop = uid.split("|")
    note = "" if days else ("Recent data too sparse for a forecast" if not fresh
                            else "No deep model beat the naive baseline")
    db.dl_forecasts.replace_one({"state": state, "crop": crop}, {
        "state": state, "crop": crop, "model": best, "mae": mae, "coverage": coverage,
        "days": days, "note": note, "trainedAt": datetime.now(timezone.utc)}, upsert=True)
    print(uid, best, {k: round(v) for k, v in mae.items()}, note)
