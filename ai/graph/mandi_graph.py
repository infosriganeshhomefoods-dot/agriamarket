"""Phase 6: Leakage-safe Mandi Graph Construction (Geographic, Correlation, Combined).

All price-correlation edges are computed strictly on train_end <= 2024-12-31
to prevent future-data leakage.
"""

from __future__ import annotations

import numpy as np
import pandas as pd


def row_normalize(adj: np.ndarray) -> np.ndarray:
    deg = adj.sum(axis=1, keepdims=True)
    deg[deg == 0] = 1.0
    return (adj / deg).astype(np.float32)


def build_mandi_graphs(df: pd.DataFrame, train_end: str = "2024-12-31") -> dict:
    nodes = sorted((df["state"] + "|" + df["crop"]).unique().tolist())
    n = len(nodes)

    # 1. Geographic & Cross-Border Crop Connectivity Graph
    a_geo = np.eye(n, dtype=np.float32)
    for i, u in enumerate(nodes):
        s1, c1 = u.split("|")
        for j, v in enumerate(nodes):
            if i == j:
                continue
            s2, c2 = v.split("|")
            if s1 == s2 and c1 != c2:
                a_geo[i, j] = 0.4
            elif c1 == c2 and s1 != s2:
                a_geo[i, j] = 0.85

    # 2. Historical Return Correlation Graph (TRAIN PERIOD ONLY -> zero leakage)
    tr = df[pd.to_datetime(df["date"]) <= pd.Timestamp(train_end)].copy()
    tr["uid"] = tr["state"] + "|" + tr["crop"]
    piv = tr.pivot_table(index="date", columns="uid", values="modal_price_ffill", aggfunc="median")[nodes]
    rets = piv.pct_change().dropna(how="all").fillna(0.0)
    corr = rets.corr().fillna(0.0).values.astype(np.float32)
    a_corr = np.where(corr > 0.10, corr, 0.0)
    np.fill_diagonal(a_corr, 1.0)

    # 3. Combined Graph
    a_comb = 0.5 * row_normalize(a_geo) + 0.5 * row_normalize(a_corr)

    return {
        "nodes": nodes,
        "A_geo": row_normalize(a_geo),
        "A_corr": row_normalize(a_corr),
        "A_combined": row_normalize(a_comb),
    }
