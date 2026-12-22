from typing import List
import numpy as np
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.security import verify_api_key

router = APIRouter(prefix="/ds", dependencies=[Depends(verify_api_key)])


class DsAnalyzeRequest(BaseModel):
    crop: str
    market: str
    prices: List[float]
    arrivals: List[float] = []


@router.post("/analyze")
def analyze_series(req: DsAnalyzeRequest):
    if len(req.prices) < 5:
        raise HTTPException(status_code=400, detail="At least 5 price points required for statistical analysis")

    p = np.array(req.prices, dtype=float)
    n = len(p)
    x = np.arange(n, dtype=float)

    # Linear regression trend & R^2
    slope, intercept = np.polyfit(x, p, 1)
    y_hat = slope * x + intercept
    ss_res = float(np.sum((p - y_hat) ** 2))
    ss_tot = float(np.sum((p - np.mean(p)) ** 2))
    r_squared = round(1.0 - (ss_res / ss_tot), 4) if ss_tot > 0 else 0.0

    # Volatility
    mean_all = float(np.mean(p))
    std_dev = float(np.std(p))
    cv_pct = round((std_dev / mean_all) * 100.0, 2) if mean_all > 0 else 0.0

    # Moving averages
    mean_7d = round(float(np.mean(p[-7:])), 2)
    mean_30d = round(float(np.mean(p[-30:])), 2)

    # Pearson correlation between arrivals and price
    corr_arrivals_price = None
    if len(req.arrivals) >= n:
        a = np.array(req.arrivals[:n], dtype=float)
        if np.std(a) > 0 and std_dev > 0:
            corr_arrivals_price = round(float(np.corrcoef(a, p)[0, 1]), 4)

    return {
        "crop": req.crop,
        "market": req.market,
        "observations": n,
        "data_category": "OBSERVED_INPUT",
        "statistics": {
            "mean_7d": mean_7d,
            "mean_30d": mean_30d,
            "std_dev": round(std_dev, 2),
            "cv_pct": cv_pct,
            "trend_slope_per_day": round(float(slope), 2),
            "trend_r_squared": r_squared,
            "corr_arrivals_vs_price": corr_arrivals_price,
        },
        "note": "Correlation indicates statistical association, not proven causation.",
    }
