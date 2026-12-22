import io

import numpy as np
from fastapi.testclient import TestClient
from PIL import Image

from app.main import app
from app.routers import leaf as leaf_router

client = TestClient(app)


class _DummyModel:
    def __init__(self, probs):
        self._probs = np.array([probs], dtype="float32")

    def predict(self, _arr):
        return self._probs


def _png_bytes() -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (64, 64), color=(34, 139, 34)).save(buf, format="PNG")
    return buf.getvalue()


def test_leaf_rejects_non_image(monkeypatch):
    monkeypatch.setenv("ML_API_KEY", "test-key")
    res = client.post(
        "/leaf",
        headers={"x-api-key": "test-key"},
        files={"file": ("report.pdf", b"%PDF-1.4 fake pdf", "application/pdf")},
    )
    assert res.status_code == 400


def test_leaf_confident_uncertain_and_unsupported(monkeypatch):
    monkeypatch.setenv("ML_API_KEY", "test-key")
    classes = ["Tomato_Early_Blight", "Tomato_Healthy", "not_a_supported_leaf"]

    monkeypatch.setattr(
        leaf_router, "_load_leaf_assets", lambda: (_DummyModel([0.85, 0.10, 0.05]), classes)
    )
    res_ok = client.post(
        "/leaf",
        headers={"x-api-key": "test-key"},
        files={"file": ("leaf.png", _png_bytes(), "image/png")},
    )
    assert res_ok.status_code == 200
    assert res_ok.json()["label"] == "Tomato_Early_Blight"
    assert res_ok.json()["uncertain"] is False

    monkeypatch.setattr(
        leaf_router, "_load_leaf_assets", lambda: (_DummyModel([0.45, 0.35, 0.20]), classes)
    )
    res_low = client.post(
        "/leaf",
        headers={"x-api-key": "test-key"},
        files={"file": ("leaf.png", _png_bytes(), "image/png")},
    )
    assert res_low.status_code == 200
    assert res_low.json()["label"] == "uncertain"
    assert res_low.json()["uncertain"] is True

    monkeypatch.setattr(
        leaf_router, "_load_leaf_assets", lambda: (_DummyModel([0.05, 0.05, 0.90]), classes)
    )
    res_unsup = client.post(
        "/leaf",
        headers={"x-api-key": "test-key"},
        files={"file": ("shoe.png", _png_bytes(), "image/png")},
    )
    assert res_unsup.status_code == 200
    assert res_unsup.json()["label"] == "uncertain"
    assert res_unsup.json()["uncertain"] is True
