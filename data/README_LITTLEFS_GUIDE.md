# ESP32 LittleFS Setup & Data Upload Guide (हिंदी एवं English)

Yah guide aapko ESP32 me `/data` folder ki web app files (`index.html`, `style.css`, `script.js`) ko **LittleFS Flash Memory** me upload karne aur chalane ki poori jankari deti hai.

---

## 📁 Data Folder Files Structure
Aapke project me `/data` folder ban chuka hai, jiske andar ye sabhi files moojood hain:
- `/data/index.html` -> Main Web Page HTML
- `/data/style.css` -> Ethereal Temple Styling
- `/data/script.js` -> ESP32 API & YouTube Player Script
- `/data/esp32_temple_firmware.ino` -> Complete C++ ESP32 Arduino Code with `LittleFS.h`

---

## 🛠️ Step-by-Step Arduino IDE Instructions

### Step 1: Install LittleFS Upload Tool in Arduino IDE
1. Arduino IDE me **ESP32 Board Support** installed hona chahiye (`https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`).
2. Download **arduino-esp32littlefs-plugin** plugin:
   - Download `.jar` file from [Arduino ESP32 LittleFS Plugin](https://github.com/lorol/arduino-esp32littlefs-plugin/releases).
   - Put it in your Arduino sketch folder: `Documents/Arduino/tools/ESP32LittleFS/tool/esp32littlefs.jar`.
3. Restart Arduino IDE.
4. **Tools** menu me aapko **"ESP32 LittleFS Data Upload"** option dikhega.

### Step 2: Code setup with `#include <LittleFS.h>`
Arduino C++ Code me LittleFS include aur mount kiya gaya hai:
```cpp
#include <WiFi.h>
#include <WebServer.h>
#include <LittleFS.h>

void setup() {
  Serial.begin(115200);

  // Mount LittleFS Filesystem
  if(!LittleFS.begin(true)){
    Serial.println("Error mounting LittleFS");
    return;
  }
  Serial.println("LittleFS Mounted Successfully!");
}
```

### Step 3: LittleFS me Data Folder Upload Karein
1. ESP32 ko USB Cable se laptop/computer me connect karein.
2. Arduino IDE me **Tools > Port** select karein.
3. Arduino IDE ke **Tools** menu par jayein aur **"ESP32 LittleFS Data Upload"** par click karein.
4. Tool automatically `/data` folder ki sabhi files (`index.html`, `style.css`, `script.js`) ko ESP32 ki Flash memory me upload kar dega!

---

## 🌐 How to Access Web App from ESP32
1. ESP32 ko power up karein.
2. Apne mobile ya laptop par Wi-Fi kholein aur connect karein:
   - **SSID**: `DivinePresence_ESP32`
   - **Password**: `12345678`
3. Browser me type karein: `http://192.168.4.1`
4. ESP32 LittleFS se direct `index.html` open ho jayega!

---

## 🎵 YouTube Link Playback Fix
Main web application me ab koi bhi YouTube URL (`https://www.youtube.com/watch?v=...`, `https://youtu.be/...`) enter karne par wo direct embedded YouTube Video & Audio Player se high-quality sound aur video play karega!
