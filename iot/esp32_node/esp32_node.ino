#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <DHT.h>
#include "secrets.h" // SSID, PASS, URL, DEVICE_ID, DEVICE_KEY, ROOT_CA

#define DHTPIN 4
#define DHTTYPE DHT11

DHT dht(DHTPIN, DHTTYPE);
const int SOIL_PIN = 34;
const int DRY_RAW = 3000; // Replace after dry-air calibration
const int WET_RAW = 1300; // Replace after wet-soil calibration

// Optional pH probe (enable only after pH 7 and pH 4 buffer calibration & 3.3V divider check)
// const int PH_PIN = 35;
// const float V7 = 2.50, V4 = 3.00;
// float readPH() {
//   long sum = 0;
//   for (int i = 0; i < 20; i++) { sum += analogReadMilliVolts(PH_PIN); delay(20); }
//   float v = sum / 20 / 1000.0;
//   return 7.0 + (v - V7) * (4.0 - 7.0) / (V4 - V7);
// }

// Optional DS18B20 soil temperature & RS-485 NPK probe:
// Add NPK readings only after verifying the probe's datasheet and comparing with a lab report.

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }
}

void loop() {
  int moisture = constrain(map(analogRead(SOIL_PIN), DRY_RAW, WET_RAW, 0, 100), 0, 100);
  float temp = dht.readTemperature();
  float humidity = dht.readHumidity();

  if (!isnan(temp) && !isnan(humidity) && WiFi.status() == WL_CONNECTED) {
    WiFiClientSecure net;
    net.setCACert(ROOT_CA);
    HTTPClient http;
    http.begin(net, URL);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-device-id", DEVICE_ID);
    http.addHeader("x-device-key", DEVICE_KEY);

    String body = "{\"moisture\":" + String(moisture) +
                  ",\"temp\":" + String(temp, 1) +
                  ",\"humidity\":" + String(humidity, 1) + "}";
    int code = http.POST(body);
    Serial.println(code);
    http.end();
  }

  delay(15UL * 60UL * 1000UL); // Every 15 minutes
}
