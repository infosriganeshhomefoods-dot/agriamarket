import os

from fastapi import Depends, FastAPI, Header, HTTPException

from app.routers.forecast import router as forecast_router
from app.routers.leaf import router as leaf_router
from app.routers.soil import router as soil_router


def verify_api_key(x_api_key: str = Header(default="")) -> None:
    expected = os.environ.get("ML_API_KEY", "")
    if not expected or x_api_key != expected:
        raise HTTPException(status_code=401, detail="Invalid API key")


app = FastAPI(title="AgriMarket ML Service", version="1.0.0")
app.include_router(forecast_router)
app.include_router(leaf_router)
app.include_router(soil_router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "ml-service"}


@app.get("/health/protected", dependencies=[Depends(verify_api_key)])
def protected_health():
    return {"status": "ok", "service": "ml-service", "auth": "verified"}

