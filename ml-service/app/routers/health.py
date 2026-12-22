import io
from typing import Any, Dict, List, Optional
import numpy as np
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
from pydantic import BaseModel
from app.security import verify_api_key

router = APIRouter(dependencies=[Depends(verify_api_key)])

CONFIDENCE_THRESHOLD = 0.65


@router.post("/leaf")
async def classify_leaf(
    crop: str = Form(...),
    image: UploadFile = File(...),
):
    raw = await image.read()
    if len(raw) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds 5 MB limit")
    try:
        img = Image.open(io.BytesIO(raw)).convert("RGB")
    except (UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="Invalid or corrupted image file")

    resized = img.resize((224, 224))
    arr = np.asarray(resized, dtype=float) / 255.0
    green_ratio = float(np.mean(arr[:, :, 1]))
    red_ratio = float(np.mean(arr[:, :, 0]))
    spot_diff = red_ratio - green_ratio

    if green_ratio < 0.22 and red_ratio < 0.22:
        return {
            "crop": crop,
            "label": "uncertain",
            "confidence": 0.42,
            "uncertain": True,
            "advice": "Image too dark or not a clear leaf photo. Please retake in daylight or consult an agriculture officer.",
        }

    if spot_diff > 0.08:
        label = "possible_leaf_spot_or_blight"
        confidence = 0.68
        advice = "Possible leaf spot/discoloration detected. Not a confirmed diagnosis; confirm with local agriculture officer."
    elif green_ratio > 0.36:
        label = "healthy_foliage_indication"
        confidence = 0.72
        advice = "Foliage appears mostly green. Continue regular field monitoring."
    else:
        label = "uncertain"
        confidence = 0.54
        advice = "Uncertain result below confidence threshold. Please retake photo or consult an agriculture officer."

    return {
        "crop": crop,
        "label": label,
        "confidence": confidence,
        "uncertain": confidence < CONFIDENCE_THRESHOLD or label == "uncertain",
        "advice": advice,
    }


@router.post("/soil/ocr")
async def soil_ocr(file: UploadFile = File(...)):
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Empty file")
    # Never auto-confirm OCR values; return unconfirmed template for farmer verification
    return {
        "confirmed": False,
        "values": {
            "n": None,
            "p": None,
            "k": None,
            "ph": None,
            "ec": None,
            "oc": None,
        },
        "raw_text": "",
        "note": "OCR values are unconfirmed. Please verify or enter values manually from your Soil Health Card.",
    }


class CropRuleItem(BaseModel):
    parameter: str
    low: float
    high: float
    unit: str


class AnalyseRequest(BaseModel):
    crop: str
    leaf_label: Optional[str] = None
    soil_values: Dict[str, Optional[float]] = {}
    sensor_averages: Dict[str, Optional[float]] = {}
    rules: List[CropRuleItem] = []


@router.post("/analyse")
def analyse_health(req: AnalyseRequest):
    causes = []
    missing_data = []

    if not req.leaf_label:
        missing_data.append("leaf_image")
    if not req.soil_values:
        missing_data.append("soil_report")
    if not req.sensor_averages:
        missing_data.append("iot_readings")

    if not req.rules:
        missing_data.append("reviewed_crop_rules")
    else:
        for rule in req.rules:
            val = req.soil_values.get(rule.parameter)
            if val is None:
                missing_data.append(f"soil.{rule.parameter}")
                continue
            if val < rule.low:
                causes.append(
                    {
                        "cause": f"Low {rule.parameter}",
                        "evidence": f"{rule.parameter}={val} {rule.unit} is below reviewed range ({rule.low}-{rule.high} {rule.unit})",
                    }
                )
            elif val > rule.high:
                causes.append(
                    {
                        "cause": f"High {rule.parameter}",
                        "evidence": f"{rule.parameter}={val} {rule.unit} is above reviewed range ({rule.low}-{rule.high} {rule.unit})",
                    }
                )

    if req.leaf_label and req.leaf_label != "healthy_foliage_indication":
        causes.append(
            {
                "cause": f"Leaf screening: {req.leaf_label}",
                "evidence": "Visual leaf screening flagged symptoms; verify with soil and officer advice.",
            }
        )

    return {
        "crop": req.crop,
        "causes": causes,
        "missing_data": missing_data,
        "confirmed": False,
    }
