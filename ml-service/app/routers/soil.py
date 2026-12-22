"""FastAPI routes for Soil Health Card OCR and crop-health cause analysis."""

from typing import Annotated

from fastapi import APIRouter, Depends, File, UploadFile
from pydantic import BaseModel

from app.routers.forecast import verify_api_key
from app.soil_rules import analyse_crop_health, extract_soil_from_bytes

router = APIRouter()


class RuleItem(BaseModel):
    parameter: str
    low: float
    high: float
    unit: str = ""
    source: str = ""


class AnalyseRequest(BaseModel):
    crop: str
    leafLabel: str | None = None
    soilValues: dict[str, float] | None = None
    testDate: str | None = None
    rules: list[RuleItem] = []
    sensorAvg: dict[str, float] | None = None


@router.post("/soil/ocr", dependencies=[Depends(verify_api_key)])
async def soil_ocr(file: Annotated[UploadFile, File()]):
    raw = await file.read()
    return extract_soil_from_bytes(raw, file.content_type or "")


@router.post("/analyse", dependencies=[Depends(verify_api_key)])
def analyse(req: AnalyseRequest):
    return analyse_crop_health(
        crop=req.crop,
        leaf_label=req.leafLabel,
        soil_values=req.soilValues,
        test_date_str=req.testDate,
        rules=[r.model_dump() for r in req.rules],
        sensor_avg=req.sensorAvg,
    )
