# AgriMarket ESP32 Field Node (Ch 12)

1. Flash `agrimarket_node.ino` using Arduino IDE or PlatformIO with `DHT sensor library`.
2. Register a device in AgriMarket (`/devices` or `POST /api/iot/devices`) to obtain a one-time `x-device-key`.
3. Calibrate `DRY_ADC` and `WET_ADC` in air and water before field deployment.
4. Set `SERVER_URL` to your Render backend URL (`https://<service>.onrender.com/api/iot/readings`).
