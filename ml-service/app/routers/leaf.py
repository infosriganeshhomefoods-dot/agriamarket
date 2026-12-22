"""FastAPI route for leaf disease & deficiency screening (Chapter 11.4)."""

import io
import json
import os
from pathlib import Path
from typing import Annotated

import numpy as np
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

from app.routers.forecast import verify_api_key

router = APIRouter()

MODELS_DIR = Path(os.environ.get("MODELS_DIR", "models"))
CONFIDENCE_THRESHOLD = float(os.environ.get("LEAF_CONFIDENCE_THRESHOLD", "0.70"))
UNSUPPORTED_CLASS = "not_a_supported_leaf"
OFFICER_ADVICE = "Not sure: retake the photo or contact an agriculture officer."

_CACHED_MODEL = None
_CACHED_CLASSES: list[str] | None = None


def _load_leaf_assets():
    global _CACHED_MODEL, _CACHED_CLASSES
    if _CACHED_MODEL is not None and _CACHED_CLASSES is not None:
        return _CACHED_MODEL, _CACHED_CLASSES

    model_file = MODELS_DIR / "leaf.keras"
    classes_file = MODELS_DIR / "classes.json"
    if not model_file.exists() or not classes_file.exists():
        return None, None

    try:
        import tensorflow as tf
    except ImportError:
        return None, None

    _CACHED_MODEL = tf.keras.models.load_model(model_file)
    _CACHED_CLASSES = json.loads(classes_file.read_text(encoding="utf-8"))
    return _CACHED_MODEL, _CACHED_CLASSES


@router.post("/leaf", dependencies=[Depends(verify_api_key)])
async def predict_leaf(file: Annotated[UploadFile, File()]):
    raw = await file.read()
    try:
        img = Image.open(io.BytesIO(raw))
        img.verify()
        img = Image.open(io.BytesIO(raw)).convert("RGB").resize((224, 224))
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise HTTPException(status_code=400, detail="Invalid image file") from exc

    model, classes = _load_leaf_assets()
    if model is None or not classes:
        raise HTTPException(status_code=503, detail="Leaf model not loaded")

    arr = np.array(img, dtype="float32")[None]
    probs = model.predict(arr)[0]
    idx = int(np.argmax(probs))
    confidence = float(probs[idx])
    raw_label = classes[idx]

    uncertain = confidence < CONFIDENCE_THRESHOLD or raw_label == UNSUPPORTED_CLASS
    label = "uncertain" if uncertain else raw_label
    advice = (
        OFFICER_ADVICE
        if uncertain
        else "Possible leaf issue detected. Confirm with soil report and agriculture officer before treatment."
    )

    return {
        "label": label,
        "confidence": round(confidence, 4),
        "uncertain": uncertain,
        "advice": advice,
    }
