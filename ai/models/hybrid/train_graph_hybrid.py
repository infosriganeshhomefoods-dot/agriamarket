"""Phase 6: Graph WaveNet & Proposed Hybrid (TFT + Graph WaveNet) on RTX 3050 GPU.

Compares:
- GraphWaveNet (Geographic Graph)
- GraphWaveNet (Correlation Graph)
- GraphWaveNet (Combined Graph + Adaptive Adjacency)
- Hybrid (TFT Temporal Attention + Graph WaveNet Spatial Encoder)

Logs runs to MLflow and evaluates on the untouched test split (2025-10-01 to 2026-04-20).
"""

from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import mlflow
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
import torch.nn.functional as F
from sklearn.metrics import mean_absolute_error, root_mean_squared_error

ROOT = Path(__file__).resolve().parents[3]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from ai.graph.mandi_graph import build_mandi_graphs

DATA_PATH = ROOT / "ai" / "data" / "processed" / "research_state_crop_daily.parquet"
OUT_DIR = ROOT / "ai" / "models" / "hybrid"
CKPT_DIR = ROOT / "ai" / "checkpoints"
MLFLOW_DB = (ROOT / "ai" / "experiments" / "mlflow.db").as_posix()

CONTEXT = 64
H = 30
QUANTILES = (0.1, 0.5, 0.9)
TEST_START = pd.Timestamp("2025-10-01")


def pinball_loss(pred: torch.Tensor, target: torch.Tensor, quantiles=QUANTILES) -> torch.Tensor:
    # pred: (B, N, H, 3), target: (B, N, H)
    losses = []
    for idx, q in enumerate(quantiles):
        err = target - pred[..., idx]
        losses.append(torch.maximum(q * err, (q - 1.0) * err))
    return torch.stack(losses, dim=-1).mean()


class GraphWaveNet(nn.Module):
    def __init__(self, num_nodes: int, in_feats: int, hidden: int = 16, horizon: int = H, use_adaptive: bool = True):
        super().__init__()
        self.use_adaptive = use_adaptive
        self.proj = nn.Linear(in_feats, hidden)
        self.tconv1 = nn.Conv1d(hidden, hidden, kernel_size=3, padding=2, dilation=2)
        self.tconv2 = nn.Conv1d(hidden, hidden, kernel_size=3, padding=4, dilation=4)
        self.gcn = nn.Linear(hidden, hidden)
        self.e1 = nn.Parameter(torch.randn(num_nodes, 8) * 0.1)
        self.e2 = nn.Parameter(torch.randn(num_nodes, 8) * 0.1)
        self.head = nn.Linear(hidden, horizon * 3)
        self.horizon = horizon

    def forward(self, x: torch.Tensor, adj: torch.Tensor) -> torch.Tensor:
        # x: (B, N, T, F)
        b, n, t, _ = x.shape
        h = F.relu(self.proj(x))  # (B, N, T, H)
        h_tc = h.reshape(b * n, t, -1).transpose(1, 2)
        h_tc = torch.tanh(self.tconv1(h_tc)[..., :t])
        h_tc = F.relu(self.tconv2(h_tc)[..., :t])
        h_last = h_tc[..., -1].reshape(b, n, -1)  # (B, N, H)

        a = adj
        if self.use_adaptive:
            adp = F.softmax(F.relu(self.e1 @ self.e2.T), dim=-1)
            a = 0.5 * adj + 0.5 * adp
        h_gcn = F.relu(self.gcn(torch.einsum("ij,bjh->bih", a, h_last))) + h_last
        out = self.head(h_gcn).reshape(b, n, self.horizon, 3)
        return out


class TFTGraphWaveNetHybrid(nn.Module):
    """Proposed Research Contribution: TFT Temporal Attention + Graph WaveNet Spatial Encoder."""

    def __init__(self, num_nodes: int, in_feats: int, hidden: int = 16, horizon: int = H):
        super().__init__()
        self.node_emb = nn.Embedding(num_nodes, hidden)
        self.in_proj = nn.Linear(in_feats, hidden)
        # TFT-style temporal self-attention + gated residual
        self.attn = nn.MultiheadAttention(embed_dim=hidden, num_heads=2, batch_first=True, dropout=0.1)
        self.grn_gate = nn.Sequential(nn.Linear(hidden, hidden), nn.Sigmoid())
        # Graph WaveNet spatial branch
        self.gwn_tconv = nn.Conv1d(hidden, hidden, kernel_size=3, padding=2, dilation=2)
        self.gcn = nn.Linear(hidden, hidden)
        self.e1 = nn.Parameter(torch.randn(num_nodes, 8) * 0.1)
        self.e2 = nn.Parameter(torch.randn(num_nodes, 8) * 0.1)
        # Fusion + multi-horizon quantile head
        self.fusion = nn.Linear(hidden * 2, hidden)
        self.head = nn.Linear(hidden, horizon * 3)
        self.horizon = horizon

    def forward(self, x: torch.Tensor, adj: torch.Tensor) -> torch.Tensor:
        b, n, t, _ = x.shape
        node_ids = torch.arange(n, device=x.device).unsqueeze(0).expand(b, n)
        n_emb = self.node_emb(node_ids).unsqueeze(2)  # (B, N, 1, H)
        h = F.relu(self.in_proj(x) + n_emb)  # (B, N, T, H)

        # Temporal TFT attention branch
        h_seq = h.reshape(b * n, t, -1)
        attn_out, _ = self.attn(h_seq, h_seq, h_seq)
        h_tft = (self.grn_gate(attn_out[:, -1, :]) * attn_out[:, -1, :] + h_seq[:, -1, :]).reshape(b, n, -1)

        # Spatial Graph WaveNet branch
        h_tc = F.relu(self.gwn_tconv(h_seq.transpose(1, 2))[..., :t])[..., -1].reshape(b, n, -1)
        adp = F.softmax(F.relu(self.e1 @ self.e2.T), dim=-1)
        a = 0.5 * adj + 0.5 * adp
        h_spatial = F.relu(self.gcn(torch.einsum("ij,bjh->bih", a, h_tc)))

        fused = F.relu(self.fusion(torch.cat([h_tft, h_spatial], dim=-1)))
        return self.head(fused).reshape(b, n, self.horizon, 3)


def prepare_tensors(df: pd.DataFrame, nodes: list[str]):
    df = df.copy()
    df["uid"] = df["state"] + "|" + df["crop"]
    dates = sorted(df["date"].unique())
    feats = ["modal_price_ffill", "rain_mm", "temp_max", "rolling_mean_7", "rolling_std_7"]

    # Build (T, N, F) panel
    panel = np.zeros((len(dates), len(nodes), len(feats)), dtype=np.float32)
    obs_mask = np.zeros((len(dates), len(nodes)), dtype=np.float32)
    for j, uid in enumerate(nodes):
        sub = df[df["uid"] == uid].set_index("date").reindex(dates)
        panel[:, j, :] = sub[feats].ffill().bfill().fillna(0.0).values
        obs_mask[:, j] = sub["is_observed"].fillna(0.0).values

    # Fit robust mean/std strictly on train dates (< 2025-01-01)
    train_idx = [i for i, d in enumerate(dates) if pd.Timestamp(d) <= pd.Timestamp("2024-12-31")]
    mu = panel[train_idx].mean(axis=0, keepdims=True)
    sd = np.where(panel[train_idx].std(axis=0, keepdims=True) < 1e-3, 1.0, panel[train_idx].std(axis=0, keepdims=True))
    norm_panel = (panel - mu) / sd

    # Target is raw modal_price (index 0)
    raw_price = panel[:, :, 0]
    p_mu = mu[0, :, 0]
    p_sd = sd[0, :, 0]

    X_tr, Y_tr, X_te, Y_te, M_te = [], [], [], [], []
    for t in range(CONTEXT, len(dates) - H):
        x_win = np.transpose(norm_panel[t - CONTEXT : t], (1, 0, 2))  # (N, T, F)
        y_win = norm_panel[t : t + H, :, 0].T  # (N, H) normalized
        m_win = obs_mask[t : t + H].T  # (N, H)
        if pd.Timestamp(dates[t]) < TEST_START:
            X_tr.append(x_win)
            Y_tr.append(y_win)
        else:
            X_te.append(x_win)
            Y_te.append(raw_price[t : t + H].T)
            M_te.append(m_win)

    return (
        np.array(X_tr, dtype=np.float32),
        np.array(Y_tr, dtype=np.float32),
        np.array(X_te, dtype=np.float32),
        np.array(Y_te, dtype=np.float32),
        np.array(M_te, dtype=np.float32),
        p_mu,
        p_sd,
    )


def train_and_eval(name: str, model: nn.Module, adj_np: np.ndarray, data_tuple, epochs: int = 20, batch_size: int = 2) -> list[dict]:
    X_tr, Y_tr, X_te, Y_te, M_te, p_mu, p_sd = data_tuple
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = model.to(device)
    adj = torch.tensor(adj_np, device=device)
    opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
    scaler = torch.amp.GradScaler("cuda", enabled=device.type == "cuda")

    ds = torch.utils.data.TensorDataset(torch.tensor(X_tr), torch.tensor(Y_tr))
    dl = torch.utils.data.DataLoader(ds, batch_size=batch_size, shuffle=False)

    model.train()
    for _ in range(epochs):
        for xb, yb in dl:
            xb, yb = xb.to(device), yb.to(device)
            opt.zero_grad()
            with torch.amp.autocast("cuda", dtype=torch.float16, enabled=device.type == "cuda"):
                out = model(xb, adj)
                loss = pinball_loss(out, yb)
            scaler.scale(loss).backward()
            scaler.unscale_(opt)
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            scaler.step(opt)
            scaler.update()

    model.eval()
    with torch.no_grad():
        preds = model(torch.tensor(X_te, device=device), adj).cpu().numpy()  # (B_te, N, H, 3)

    # Unscale predictions back to INR/quintal
    lo = preds[..., 0] * p_sd[None, :, None] + p_mu[None, :, None]
    mid = preds[..., 1] * p_sd[None, :, None] + p_mu[None, :, None]
    hi = preds[..., 2] * p_sd[None, :, None] + p_mu[None, :, None]

    return lo, mid, hi, Y_te, M_te


def run_phase6() -> dict:
    torch.manual_seed(42)
    np.random.seed(42)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    CKPT_DIR.mkdir(parents=True, exist_ok=True)

    df = pd.read_parquet(DATA_PATH)
    graphs = build_mandi_graphs(df)
    nodes = graphs["nodes"]
    data_tuple = prepare_tensors(df, nodes)
    in_feats = data_tuple[0].shape[-1]

    mlflow.set_tracking_uri(f"sqlite:///{MLFLOW_DB}")
    mlflow.set_experiment("agrimarket_phase6_graph_hybrid")

    configs = [
        ("GraphWaveNet_Geo", GraphWaveNet(len(nodes), in_feats, use_adaptive=False), graphs["A_geo"], 2),
        ("GraphWaveNet_Corr", GraphWaveNet(len(nodes), in_feats, use_adaptive=False), graphs["A_corr"], 2),
        ("GraphWaveNet_Combined", GraphWaveNet(len(nodes), in_feats, use_adaptive=True), graphs["A_combined"], 2),
        ("Hybrid_TFT_GraphWaveNet", TFTGraphWaveNetHybrid(len(nodes), in_feats), graphs["A_combined"], 1),
    ]

    rows = []
    for name, mdl, adj_np, bs in configs:
        with mlflow.start_run(run_name=name) as run:
            lo, mid, hi, y_te, m_te = train_and_eval(name, mdl, adj_np, data_tuple, epochs=20, batch_size=bs)
            for j, uid in enumerate(nodes):
                mask = m_te[:, j, :] == 1
                if not mask.any():
                    continue
                yt = y_te[:, j, :][mask]
                ym = mid[:, j, :][mask]
                yl = lo[:, j, :][mask]
                yh = hi[:, j, :][mask]
                state, crop = uid.split("|")
                rows.append({
                    "state": state,
                    "crop": crop,
                    "model": name,
                    "horizon": H,
                    "mae": round(float(mean_absolute_error(yt, ym)), 2),
                    "rmse": round(float(root_mean_squared_error(yt, ym)), 2),
                    "coverage_80": round(float(np.mean((yt >= yl) & (yt <= yh))) * 100.0, 2),
                    "mlflow_run_id": run.info.run_id,
                })
            mean_mae = float(np.mean([r["mae"] for r in rows if r["model"] == name]))
            mlflow.log_metric("mean_mae_h30", round(mean_mae, 2))
            if name == "Hybrid_TFT_GraphWaveNet":
                torch.save(mdl.state_dict(), CKPT_DIR / "phase6_hybrid_tft_gwn.pt")
            del mdl
            torch.cuda.empty_cache()

    res_df = pd.DataFrame(rows)
    res_df.to_csv(OUT_DIR / "phase6_graph_hybrid_results.csv", index=False)
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "gpu": torch.cuda.get_device_name(0) if torch.cuda.is_available() else "cpu",
        "horizon": H,
        "summary_mean_mae": {m: round(float(g["mae"].mean()), 2) for m, g in res_df.groupby("model")},
        "summary_coverage_80": {m: round(float(g["coverage_80"].mean()), 2) for m, g in res_df.groupby("model")},
        "results": rows,
    }
    (OUT_DIR / "phase6_graph_hybrid_results.json").write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


if __name__ == "__main__":
    out = run_phase6()
    print(json.dumps({
        "gpu": out["gpu"],
        "summary_mean_mae": out["summary_mean_mae"],
        "summary_coverage_80": out["summary_coverage_80"],
    }, indent=2))
