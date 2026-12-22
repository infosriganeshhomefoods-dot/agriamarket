import os

from fastapi import Depends, FastAPI, Header, HTTPException


def verify_api_key(x_api_key: str = Header(default="")) -> None:
    expected = os.environ.get("ML_API_KEY", "")
    if not expected or x_api_key != expected:
        raise HTTPException(status_code=401, detail="Invalid API key")


app = FastAPI(title="AgriMarket ML Service", version="1.0.0")


@app.get("/health")
def health():
    return {"status": "ok", "service": "ml-service"}


@app.get("/health/protected", dependencies=[Depends(verify_api_key)])
def protected_health():
    return {"status": "ok", "service": "ml-service", "auth": "verified"}
