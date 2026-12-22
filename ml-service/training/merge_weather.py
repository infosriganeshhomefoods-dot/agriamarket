"""Merge daily district weather (rainfall, temp) with cleaned mandi prices."""

import pandas as pd
import requests


def fetch_open_meteo_daily(lat: float, lng: float, start_date: str, end_date: str, district: str) -> pd.DataFrame:
    """Fetch historical daily weather from Open-Meteo archive API."""
    url = "https://archive-api.open-meteo.com/v1/archive"
    resp = requests.get(
        url,
        params={
            "latitude": lat,
            "longitude": lng,
            "start_date": start_date,
            "end_date": end_date,
            "daily": "precipitation_sum,temperature_2m_min,temperature_2m_max",
            "timezone": "Asia/Kolkata",
        },
        timeout=30,
    )
    resp.raise_for_status()
    daily = resp.json().get("daily", {})
    return pd.DataFrame(
        {
            "date": pd.to_datetime(daily.get("time", [])),
            "district": district,
            "rainfall_mm": daily.get("precipitation_sum", []),
            "temp_min": daily.get("temperature_2m_min", []),
            "temp_max": daily.get("temperature_2m_max", []),
            "weather_source": "Open-Meteo",
        }
    )


def merge_weather(prices_df: pd.DataFrame, weather_df: pd.DataFrame) -> pd.DataFrame:
    p = prices_df.copy()
    w = weather_df.copy()
    p["date"] = pd.to_datetime(p["date"])
    w["date"] = pd.to_datetime(w["date"])
    w = w.drop_duplicates(subset=["district", "date"])

    merged = p.merge(w, on=["district", "date"], how="left")
    merged["rainfall_mm"] = merged["rainfall_mm"].fillna(0.0)
    return merged
