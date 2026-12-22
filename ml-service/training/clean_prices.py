"""Clean and deduplicate mandi price records per Chapter 8 rules."""

import pandas as pd

from training.master_names import normalize_crop, normalize_market, to_rs_per_quintal

REQUIRED_COLUMNS = {"date", "market", "commodity", "modal_price"}


def _pick_date_col(df: pd.DataFrame) -> str | None:
    for col in ("date", "arrival_date", "price_date"):
        if col in df.columns:
            return col
    return None


def clean_prices(raw_df: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    df = raw_df.copy()
    df.columns = [str(c).strip().lower() for c in df.columns]

    date_col = _pick_date_col(df)
    if date_col and date_col != "date":
        df["date"] = df[date_col]

    missing_cols = REQUIRED_COLUMNS - set(df.columns)
    if missing_cols:
        raise ValueError(f"Missing required columns: {sorted(missing_cols)}")

    total_rows = len(df)
    rejected_logs: list[dict] = []

    df["date"] = pd.to_datetime(df["date"], dayfirst=True, errors="coerce")
    bad_dates = df["date"].isna()
    for idx in df[bad_dates].index:
        rejected_logs.append({"row": int(idx), "reason": "invalid_date"})
    df = df[~bad_dates].copy()

    unit_col = df["unit"] if "unit" in df.columns else pd.Series(["quintal"] * len(df), index=df.index)
    for col in ("min_price", "max_price", "modal_price", "arrivals"):
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")
        else:
            df[col] = 0.0 if col == "arrivals" else pd.NA

    for idx, row in df.iterrows():
        u = str(unit_col.loc[idx]) if pd.notna(unit_col.loc[idx]) else "quintal"
        for pcol in ("min_price", "max_price", "modal_price"):
            if pd.notna(row[pcol]):
                df.at[idx, pcol] = to_rs_per_quintal(float(row[pcol]), u)

    invalid_price = df["modal_price"].isna() | (df["modal_price"] <= 0)
    for idx in df[invalid_price].index:
        rejected_logs.append({"row": int(idx), "reason": "non_positive_or_missing_modal_price"})
    df = df[~invalid_price].copy()

    df["commodity"] = df["commodity"].map(normalize_crop)
    unknown_crop = df["commodity"].isna()
    for idx in df[unknown_crop].index:
        rejected_logs.append({"row": int(idx), "reason": "unsupported_commodity"})
    df = df[~unknown_crop].copy()

    market_info = df["market"].map(normalize_market)
    df["market"] = market_info.map(lambda x: x[0])
    if "district" not in df.columns:
        df["district"] = market_info.map(lambda x: x[1])
    else:
        df["district"] = df["district"].fillna(market_info.map(lambda x: x[1]))

    if "state" not in df.columns:
        df["state"] = "Andhra Pradesh"
    if "variety" not in df.columns:
        df["variety"] = "Other"
    df["variety"] = df["variety"].fillna("Other").astype(str).str.strip()
    df["arrivals"] = df["arrivals"].fillna(0.0).clip(lower=0.0)
    if "source" not in df.columns:
        df["source"] = "AGMARKNET"

    before_dedup = len(df)
    df = df.drop_duplicates(subset=["date", "market", "commodity", "variety"], keep="first")
    duplicates_dropped = before_dedup - len(df)

    # Flag extreme values (> 3 std from crop-market median) without removing real shocks
    df["extreme_flag"] = False
    for (_, _), grp in df.groupby(["commodity", "market"]):
        if len(grp) >= 5:
            med = grp["modal_price"].median()
            std = grp["modal_price"].std()
            if pd.notna(std) and std > 0:
                mask = (grp["modal_price"] - med).abs() > 3 * std
                df.loc[grp.index[mask], "extreme_flag"] = True

    df = df.sort_values(["commodity", "market", "date"]).reset_index(drop=True)

    summary = {
        "total_rows": total_rows,
        "kept_rows": len(df),
        "duplicates_dropped": duplicates_dropped,
        "rejected_rows": len(rejected_logs),
        "extreme_flagged": int(df["extreme_flag"].sum()),
        "crops": sorted(df["commodity"].unique().tolist()),
        "markets": sorted(df["market"].unique().tolist()),
        "date_min": df["date"].min().strftime("%Y-%m-%d") if len(df) else None,
        "date_max": df["date"].max().strftime("%Y-%m-%d") if len(df) else None,
        "rejected_logs": rejected_logs[:50],
    }
    return df, summary
