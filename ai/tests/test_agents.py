from fastapi.testclient import TestClient
from app.main import app
from app.security import API_KEY

client = TestClient(app)
HEADERS = {"x-api-key": API_KEY}


def test_list_agent_models():
    res = client.get("/agents/models", headers=HEADERS)
    assert res.status_code == 200
    body = res.json()
    assert len(body["agents"]) == 5
    assert "AgriMarket Intelligence AI" in body["project_title"]


def test_run_multi_agent_pipeline():
    res = client.post(
        "/agents/run",
        headers=HEADERS,
        json={
            "crop": "chilli",
            "market": "Guntur",
            "prices": [14800 + i * 60 for i in range(15)],
            "arrivals": [1100 - i * 10 for i in range(15)],
            "qty": 20,
            "soil_ph": 5.4,
            "moisture": 22,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert len(body["results"]) == 4
    assert body["results"][0]["agent"] == "price_forecast_agent"
    assert body["results"][1]["agent"] == "shock_explainer_agent"
    assert body["results"][2]["agent"] == "soil_iot_agent"
    assert body["results"][3]["agent"] == "decision_match_agent"
