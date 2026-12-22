from typing import List, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.agents.agrimarket_agents import get_model_cards, run_agrimarket_pipeline
from app.security import verify_api_key

router = APIRouter(prefix="/agents", dependencies=[Depends(verify_api_key)])


class AgentRunRequest(BaseModel):
    crop: str = "chilli"
    market: str = "Guntur"
    prices: List[float]
    arrivals: List[float] = []
    qty: float = 10.0
    soil_ph: Optional[float] = None
    moisture: Optional[float] = None
    leaf_label: Optional[str] = None


@router.get("/models")
def list_models():
    return get_model_cards()


@router.post("/run")
def run_agents(req: AgentRunRequest):
    return run_agrimarket_pipeline(req.model_dump())
