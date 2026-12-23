import sys
from pathlib import Path
import pandas as pd
import torch

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from ai.graph.mandi_graph import build_mandi_graphs
from ai.models.hybrid.train_graph_hybrid import TFTGraphWaveNetHybrid


def test_graph_no_future_leakage():
    dates = pd.date_range("2024-01-01", periods=30, freq="D")
    rows = []
    for s in ["Andhra Pradesh", "Telangana"]:
        for c in ["tomato", "onion"]:
            for i, d in enumerate(dates):
                rows.append({
                    "date": d,
                    "state": s,
                    "crop": c,
                    "modal_price_ffill": 2000.0 + i * 5.0,
                })
    df = pd.DataFrame(rows)
    df_perturbed = df.copy()
    df_perturbed.loc[df_perturbed["date"] > "2024-01-20", "modal_price_ffill"] = 99999.0

    g1 = build_mandi_graphs(df, train_end="2024-01-20")
    g2 = build_mandi_graphs(df_perturbed, train_end="2024-01-20")
    assert (g1["A_corr"] == g2["A_corr"]).all()


def test_hybrid_forward_shape():
    mdl = TFTGraphWaveNetHybrid(num_nodes=4, in_feats=5, hidden=16, horizon=30)
    x = torch.randn(2, 4, 64, 5)
    adj = torch.eye(4)
    out = mdl(x, adj)
    assert out.shape == (2, 4, 30, 3)
