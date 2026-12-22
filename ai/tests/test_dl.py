import io
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app
from app.security import API_KEY

client = TestClient(app)
HEADERS = {"x-api-key": API_KEY}


def test_yolov8_and_mobilenet_leaf_detection():
    img = Image.new("RGB", (224, 224), color=(30, 140, 40))
    # Draw a discolored lesion patch in center
    for x in range(80, 140):
        for y in range(80, 140):
            img.putpixel((x, y), (180, 60, 40))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")

    res = client.post(
        "/leaf",
        headers=HEADERS,
        data={"crop": "chilli"},
        files={"image": ("spotted_leaf.jpg", buf.getvalue(), "image/jpeg")},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["model_arch"] == "YOLOv8n + MobileNetV3-Large"
    assert len(body["top3_classes"]) == 3
    assert len(body["yolov8_detections"]) == 1
    assert body["yolov8_detections"][0]["detector"] == "YOLOv8n-LeafScreening"
