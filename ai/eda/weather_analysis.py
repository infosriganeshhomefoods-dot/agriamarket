import json
from pathlib import Path
from typing import Any, Dict
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
from eda.weather_anomalies import detect_weather_anomalies
from eda.weather_seasonality import compute_weather_seasonality
from eda.weather_trends import compute_weather_trends


def run_weather_eda(weather_csv: Path, figures_dir: Path) -> Dict[str, Any]:
    df = pd.read_csv(weather_csv)
    figures_dir.mkdir(parents=True, exist_ok=True)

    summary_stats = (
        df.groupby("district")[["temp_max", "temp_min", "rainfall_mm"]]
        .agg(["count", "mean", "std", "min", "max"])
        .round(2)
    )
    trends = compute_weather_trends(df)
    seasonality = compute_weather_seasonality(df)
    anomalies = detect_weather_anomalies(df)

    # Figure 1: District Mean Temp Max & Min
    fig, ax = plt.subplots(figsize=(9, 4.5))
    dist_means = df.groupby("district")[["temp_max", "temp_min"]].mean().sort_values("temp_max")
    dist_means.plot(kind="barh", ax=ax, color=["#d97706", "#0d9488"])
    ax.set_title("Andhra Pradesh 5-Year Mean Max & Min Temperature by District (2021-2026)")
    ax.set_xlabel("Temperature (C)")
    fig.tight_layout()
    fig.savefig(figures_dir / "weather_district_temperatures.png", dpi=140)
    plt.close(fig)

    # Figure 2: Monthly Rainfall Pattern across AP Districts
    work = df.copy()
    work["month"] = pd.to_datetime(work["date"]).dt.month
    fig, ax = plt.subplots(figsize=(9, 4.5))
    monthly_rain = work.groupby("month")["rainfall_mm"].mean()
    monthly_rain.plot(kind="bar", ax=ax, color="#2563eb")
    ax.set_title("Mean Daily Rainfall by Month Across 8 AP Districts (2021-2026)")
    ax.set_xlabel("Month")
    ax.set_ylabel("Mean Daily Rainfall (mm)")
    fig.tight_layout()
    fig.savefig(figures_dir / "weather_monthly_rainfall.png", dpi=140)
    plt.close(fig)

    # Figure 3: Annual Total Rainfall Comparison
    work["year"] = pd.to_datetime(work["date"]).dt.year
    fig, ax = plt.subplots(figsize=(9, 4.5))
    annual = work.groupby(["year", "district"])["rainfall_mm"].sum().unstack()
    annual.plot(kind="line", marker="o", ax=ax)
    ax.set_title("Annual Rainfall Variation by AP District (2021-2026)")
    ax.set_ylabel("Annual Rainfall (mm)")
    ax.legend(fontsize=7, ncol=2)
    fig.tight_layout()
    fig.savefig(figures_dir / "weather_annual_rainfall.png", dpi=140)
    plt.close(fig)

    return {
        "rows_analyzed": int(len(df)),
        "districts": sorted(df["district"].unique().tolist()),
        "missing_values": int(df[["temp_max", "temp_min", "rainfall_mm"]].isna().sum().sum()),
        "trends": trends,
        "seasonality": seasonality,
        "anomalies": anomalies,
        "figures": [
            "weather_district_temperatures.png",
            "weather_monthly_rainfall.png",
            "weather_annual_rainfall.png",
        ],
        "summary_table_keys": list(summary_stats.columns.levels[0]),
    }


if __name__ == "__main__":
    ai_root = Path(__file__).resolve().parents[1]
    res = run_weather_eda(
        ai_root / "data" / "interim" / "weather_ap_5yr.csv",
        ai_root / "data" / "reports" / "figures",
    )
    out = ai_root / "data" / "reports" / "weather_eda_summary.json"
    out.write_text(json.dumps(res, indent=2), encoding="utf-8")
    print("Weather EDA complete:", res["rows_analyzed"], "rows,", len(res["figures"]), "figures")
