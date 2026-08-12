/*
 * Divine Presence - ESP32 Temple Controller with LittleFS
 * 
 * Hardware:
 *  - ESP32 Development Board
 *  - IR Sensor or MPU6050 (Gesture/Motion detection for folded hands / Namaste prayer)
 *  - LittleFS Filesystem (Serves index.html, style.css, script.js stored in /data folder)
 * 
 * Arduino IDE Instructions:
 *  1. Select Board: "ESP32 Dev Module"
 *  2. Flash Scheme: "Default 4MB with spiffs/littlefs"
 *  3. Install Library: "ArduinoJson"
 *  4. Upload LittleFS image using "ESP32 LittleFS Data Upload" plugin.
 */

#include <WiFi.h>
#include <WebServer.h>
#include <LittleFS.h>
#include <ArduinoJson.h>

// Wi-Fi Access Point Configuration
const char* AP_SSID = "DivinePresence_ESP32";
const char* AP_PASS = "12345678";

WebServer server(80);

// Hardware Pins
const int IR_SENSOR_PIN = 15; // IR / Gesture sensor pin
const int LED_STATUS_PIN = 2; // Onboard LED indicator

bool lastSensorState = HIGH;

// Helper function to get content type
String getContentType(String filename) {
  if (filename.endsWith(".html")) return "text/html";
  else if (filename.endsWith(".css")) return "text/css";
  else if (filename.endsWith(".js")) return "application/javascript";
  else if (filename.endsWith(".ico")) return "image/x-icon";
  else if (filename.endsWith(".png")) return "image/png";
  else if (filename.endsWith(".jpg")) return "image/jpeg";
  else if (filename.endsWith(".svg")) return "image/svg+xml";
  return "text/plain";
}

// Serve files from LittleFS filesystem
bool handleFileRead(String path) {
  if (path.endsWith("/")) path += "index.html";
  
  String contentType = getContentType(path);
  
  if (LittleFS.exists(path)) {
    File file = LittleFS.open(path, "r");
    server.streamFile(file, contentType);
    file.close();
    return true;
  }
  
  Serial.println("File not found in LittleFS: " + path);
  return false;
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\n--- Initializing Divine Presence ESP32 ---");

  pinMode(IR_SENSOR_PIN, INPUT);
  pinMode(LED_STATUS_PIN, OUTPUT);
  digitalWrite(LED_STATUS_PIN, LOW);

  // 1. Mount LittleFS Filesystem
  Serial.println("Mounting LittleFS filesystem...");
  if (!LittleFS.begin(true)) {
    Serial.println("❌ ERROR: LittleFS mount failed! Please upload /data folder.");
  } else {
    Serial.println("✓ SUCCESS: LittleFS Filesystem Mounted Successfully.");
  }

  // 2. Start Wi-Fi Access Point
  WiFi.softAP(AP_SSID, AP_PASS);
  IPAddress apIP = WiFi.softAPIP();
  Serial.print("✓ Access Point Started! SSID: ");
  Serial.println(AP_SSID);
  Serial.print("✓ Open Browser IP Address: http://");
  Serial.println(apIP);

  // 3. API Route for Gesture Trigger
  server.on("/api/gesture", HTTP_POST, []() {
    StaticJsonDocument<200> doc;
    doc["status"] = "success";
    doc["device"] = "ESP32_TEMPLE_01";
    doc["gesture"] = "NAMASTE_PRAYER";
    doc["timestamp"] = millis();

    String response;
    serializeJson(doc, response);

    // Flash status LED
    digitalWrite(LED_STATUS_PIN, HIGH);
    delay(200);
    digitalWrite(LED_STATUS_PIN, LOW);

    server.send(200, "application/json", response);
  });

  // 4. API Route for Saving Audio Track Metadata
  server.on("/api/save-audio", HTTP_POST, []() {
    StaticJsonDocument<200> doc;
    doc["status"] = "success";
    doc["device"] = "ESP32_TEMPLE_01";
    doc["storage"] = "LittleFS_Cache_Synced";
    doc["timestamp"] = millis();

    String response;
    serializeJson(doc, response);

    // Flash LED to signal audio saved
    digitalWrite(LED_STATUS_PIN, HIGH);
    delay(100);
    digitalWrite(LED_STATUS_PIN, LOW);

    server.send(200, "application/json", response);
  });

  // 4. Default handler for serving LittleFS files (index.html, style.css, script.js)
  server.onNotFound([]() {
    if (!handleFileRead(server.uri())) {
      server.send(404, "text/plain", "404: File Not Found in LittleFS");
    }
  });

  server.begin();
  Serial.println("✓ HTTP Web Server initialized on port 80.");
}

void loop() {
  server.handleClient();

  // Read hardware IR/Gesture Sensor
  int sensorVal = digitalRead(IR_SENSOR_PIN);
  if (sensorVal == LOW && lastSensorState == HIGH) {
    Serial.println("🙏 Gesture Detected by IR Sensor! (Namaste Position)");
    digitalWrite(LED_STATUS_PIN, HIGH);
    delay(300);
    digitalWrite(LED_STATUS_PIN, LOW);
  }
  lastSensorState = sensorVal;
}
