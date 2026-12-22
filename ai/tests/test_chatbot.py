from fastapi.testclient import TestClient
from app.main import app
from app.security import API_KEY

client = TestClient(app)
HEADERS = {"x-api-key": API_KEY}


def test_chatbot_supports_telugu_english_hindi():
    for lang, msg, expected_intent in [
        ("te", "మిర్చి ధర అంచనా చెప్పండి", "forecast"),
        ("en", "How does YOLOv8 leaf check work?", "health"),
        ("hi", "PMFBY बीमा कैसे करें?", "insurance"),
    ]:
        res = client.post(
            "/chat",
            headers=HEADERS,
            json={"message": msg, "lang": lang, "crop": "chilli"},
        )
        assert res.status_code == 200
        body = res.json()
        assert body["lang"] == lang
        assert body["intent"] == expected_intent
        assert len(body["reply"]) > 10
