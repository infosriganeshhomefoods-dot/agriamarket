from fastapi import FastAPI, Depends
from app.security import API_KEY, verify_api_key
from app.routers import agents, chatbot, datascience, forecast, health, models_api

app = FastAPI(title="AgriMarket ML Service", version="1.0.0")

app.include_router(forecast.router)
app.include_router(health.router)
app.include_router(agents.router)
app.include_router(chatbot.router)
app.include_router(datascience.router)
app.include_router(models_api.router)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "ml-service"}


@app.get("/secure-ping")
def secure_ping(_: bool = Depends(verify_api_key)):
    return {"status": "ok", "authenticated": True}
