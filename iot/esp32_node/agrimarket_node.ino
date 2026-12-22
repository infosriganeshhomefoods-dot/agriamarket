/*
 * AgriMarket Intelligence AI — ESP32 Field Node (Ch 12)
 * Reads capacitive soil moisture, DHT22 temp/humidity, and optional pH every 15 minutes
 * and posts over HTTPS to /api/iot/readings using x-device-key.
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define MOISTURE_PIN 34
#define PH_PIN 35

// Configure via local secrets header or provisioning before flashing
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* SERVER_URL = "https://your-agrimarket-server.onrender.com/api/iot/readings";
const char* DEVICE_KEY = "agm_paste_device_key_here";

// Calibration constants (replace after 2-point air/water calibration in field)
const int DRY_ADC = 3200;
const int WET_ADC = 1400;
const unsigned long INTERVAL_MS = 15UL * 60UL * 1000UL;

DHT dht(DHTPIN, DHTTYPE);

float readMoisturePct() {
  int raw = analogRead(MOISTURE_PIN);
  float pct = 100.0f * (float)(DRY_ADC - raw) / (float)(DRY_ADC - WET_ADC);
  if (pct < 0.0f) pct = 0.0f;
  if (pct > 100.0f) pct = 100.0f;
  return pct;
}

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    float moisture = readMoisturePct();
    float temp = dht.readTemperature();
    float humidity = dht.readHumidity();

    if (!isnan(temp) && !isnan(humidity)) {
      WiFiClientSecure client;
      client.setInsecure(); // Replace with root CA cert in production
      HTTPClient http;
      http.begin(client, SERVER_URL);
      http.addHeader("Content-Type", "application/json");
      http.addHeader("x-device-key", DEVICE_KEY);

      String payload = "{\"moisture\":" + String(moisture, 1) +
                       ",\"temp\":" + String(temp, 1) +
                       ",\"humidity\":" + String(humidity, 1) + "}";
      int code = http.POST(payload);
      Serial.printf("POST /api/iot/readings -> %d\n", code);
      http.end();
    }
  }
  delay(INTERVAL_MS);
}
