#include <Arduino.h>
#include <ArduinoJson.h>
#include <DFRobotDFPlayerMini.h>
#include <HardwareSerial.h>
#include <PubSubClient.h>
#include <WiFi.h>
#include <WiFiManager.h>
#include <FastLED.h>

// ─── Pin Definitions ────────────────────────────────────────────────────────
#define RADAR_PIN 14
#define LED_PIN 4
#define DFPLAYER_TX 17
#define DFPLAYER_RX 16
#define STATUS_LED 2
#define RESET_BUTTON 0

// ─── Premium LED Settings ───────────────────────────────────────────────────
#define NUM_LEDS 45
#define LED_TYPE WS2812B
#define COLOR_ORDER GRB
CRGB leds[NUM_LEDS];

// ─── Factory Reset Configuration ────────────────────────────────────────────
const unsigned long RESET_HOLD_MS = 5000;

// ─── MQTT Broker (EMQX Serverless Free Tier) ───────────────────────────────
const char *MQTT_BROKER = "broker.emqx.io";
const int MQTT_PORT = 1883;
const char *MQTT_USER = "";
const char *MQTT_PASS = "";
const char *MQTT_CLIENT = "smartmandir-esp32-001";

// ─── MQTT Topics ────────────────────────────────────────────────────────────
const char *TOPIC_STATUS = "mandir/status";
const char *TOPIC_COMMAND = "mandir/command";
const char *TOPIC_RADAR = "mandir/radar";

// ─── Timing Constants (ms) ──────────────────────────────────────────────────
const unsigned long PRAYER_TIMEOUT_MS = 30000;
const unsigned long MQTT_RECONNECT_MS = 5000;
const unsigned long STATUS_PUBLISH_MS = 30000;
const unsigned long RADAR_DEBOUNCE_MS = 100;
const unsigned long LED_BLINK_MS = 500;

// ─── Volume Constraints ─────────────────────────────────────────────────────
const uint8_t VOLUME_MAX = 20;
const uint8_t VOLUME_MIN = 0;
const uint8_t VOLUME_DEFAULT = 17;

// ─── WiFiManager Portal Configuration ───────────────────────────────────────
const char *AP_NAME = "Smart Mandir Setup";
const char *AP_PASSWORD = "";
const int PORTAL_TIMEOUT = 120;

// ─── Objects ────────────────────────────────────────────────────────────────
WiFiClient wifiClient;
PubSubClient mqtt(wifiClient);
HardwareSerial dfSerial(2);
DFRobotDFPlayerMini dfPlayer;
WiFiManager wifiManager;

// ─── State Machine ─────────────────────────────────────────────────────────
struct MandirState {
  bool isPlaying = false;
  uint8_t volume = VOLUME_DEFAULT;
  uint8_t currentTrack = 1;
  uint8_t totalTracks = 255;
  bool motionDetected = false;
  bool devoteePresent = false;
  uint16_t footfallToday = 0;
  bool wifiConnected = false;
  bool mqttConnected = false;
};

MandirState state;
MandirState lastPublished;

// ─── Reset Button State ─────────────────────────────────────────────────────
unsigned long resetBtnPressStart = 0;
bool resetBtnWasPressed = false;
bool resetTriggered = false;

// ─── Timing Variables (non-blocking) ────────────────────────────────────────
unsigned long lastMqttAttempt    = 0;
unsigned long lastStatusPublish  = 0;
unsigned long lastRadarRead      = 0;
unsigned long lastMotionTime     = 0;
unsigned long lastLedToggle      = 0;
bool          ledState           = false;

// ─── Radar Filtering ────────────────────────────────────────────────────────
const int     RADAR_CONFIRM_READS = 1;
int           radarHighCount      = 0;

// ─── Divine Aura State Machine ──────────────────────────────────────────────
enum AuraState { AURA_OFF, AURA_ARRIVING, AURA_PRAYING, AURA_LEAVING };
AuraState currentAura = AURA_OFF;
unsigned long lastAuraUpdate = 0;
int currentScrollPixel = 0;
int currentFadeBrightness = 200;

// ─── Forward Declarations ───────────────────────────────────────────────────
void setupWiFiManager();
void setupMQTT();
void setupDFPlayer();
void setupRadar();
void setupLEDs();
void setupResetButton();
void loopWiFi();
void loopMQTT();
void loopRadar();
void loopStatusPublish();
void loopStatusLED();
void loopAuraLEDs();
void loopResetButton();
void factoryReset();
void mqttCallback(char *topic, byte *payload, unsigned int length);
void publishState(bool force = false);
void publishRadarEvent(bool entered);
void handleCommand(const char *cmd, int value);
bool stateChanged();
void dfPlay();
void dfPause();
void dfNext();
void dfPrev();
void dfSetVolume(uint8_t vol);

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  SETUP
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

void setup() {
  Serial.begin(115200);
  delay(100);

  setupLEDs();
  
  delay(900);

  Serial.println(F("\n======================================"));
  Serial.println(F("  Smart Mandir Pro v3.5 — Booting..."));
  Serial.println(F("======================================"));

  pinMode(STATUS_LED, OUTPUT);
  setupResetButton();

  setupWiFiManager();

  setupRadar();
  setupDFPlayer();
  setupMQTT();

  Serial.println(F("[BOOT] All subsystems initialized."));
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  MAIN LOOP — 100% NON-BLOCKING
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

void loop() {
  loopResetButton();
  loopWiFi();
  loopMQTT();
  loopRadar();
  loopAuraLEDs();
  loopStatusPublish();
  loopStatusLED();

  if (state.mqttConnected) {
    mqtt.loop();
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  Divine Aura Logic (Non-Blocking LED Animations)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

void setupLEDs() {
  FastLED.setMaxPowerInVoltsAndMilliamps(5, 1000);
  FastLED.addLeds<LED_TYPE, LED_PIN, COLOR_ORDER>(leds, NUM_LEDS).setCorrection(TypicalLEDStrip);
  FastLED.clear();
  FastLED.show();
}

void loopAuraLEDs() {
  switch (currentAura) {
    case AURA_OFF:
      break;

    case AURA_ARRIVING:
      if (millis() - lastAuraUpdate > 30) {
        lastAuraUpdate = millis();
        if (currentScrollPixel < NUM_LEDS) {
          leds[currentScrollPixel] = CRGB(255, 69, 0);
          FastLED.show();
          currentScrollPixel++;
        } else {
          currentAura = AURA_PRAYING;
        }
      }
      break;

    case AURA_PRAYING:
      {
        uint8_t breath = beatsin8(15, 80, 200);
        FastLED.setBrightness(breath);
        fill_solid(leds, NUM_LEDS, CRGB(255, 69, 0));
        
        if(random8() < 15) {
          leds[random16(NUM_LEDS)] = CRGB(255, 200, 0);
        }
        FastLED.show();
      }
      break;

    case AURA_LEAVING:
      if (millis() - lastAuraUpdate > 20) {
        lastAuraUpdate = millis();
        currentFadeBrightness -= 5;
        if (currentFadeBrightness > 0) {
          FastLED.setBrightness(currentFadeBrightness);
          FastLED.show();
        } else {
          FastLED.clear();
          FastLED.show();
          currentAura = AURA_OFF;
        }
      }
      break;
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  Factory Reset Button
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

void setupResetButton() {
  pinMode(RESET_BUTTON, INPUT_PULLUP);
  Serial.println(F("[RESET] Factory reset button active on GPIO 0"));
}

void loopResetButton() {
  bool pressed = (digitalRead(RESET_BUTTON) == LOW);

  if (pressed && !resetBtnWasPressed) {
    resetBtnPressStart = millis();
    resetBtnWasPressed = true;
    resetTriggered = false;
    Serial.println(F("[RESET] Button pressed — hold for 5s to reset..."));
  }

  if (pressed && resetBtnWasPressed && !resetTriggered) {
    unsigned long held = millis() - resetBtnPressStart;

    if (held > 1000) {
      unsigned long blinkRate = max(50UL, 500UL - (held / 10));
      if (millis() - lastLedToggle > blinkRate) {
        ledState = !ledState;
        digitalWrite(STATUS_LED, ledState);
        lastLedToggle = millis();
      }
    }

    if (held >= RESET_HOLD_MS) {
      resetTriggered = true;
      factoryReset();
    }
  }

  if (!pressed && resetBtnWasPressed) {
    resetBtnWasPressed = false;
    if (!resetTriggered) {
      Serial.println(F("[RESET] Button released early — reset cancelled."));
    }
  }
}

void factoryReset() {
  Serial.println(F(""));
  Serial.println(F("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!"));
  Serial.println(F("  FACTORY RESET — Wiping Wi-Fi..."));
  Serial.println(F("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!"));
  Serial.println(F(""));

  for (int i = 0; i < 10; i++) {
    digitalWrite(STATUS_LED, HIGH);
    delay(100);
    digitalWrite(STATUS_LED, LOW);
    delay(100);
  }

  wifiManager.resetSettings();

  Serial.println(F("[RESET] Credentials wiped. Rebooting into Setup AP..."));
  delay(500);

  ESP.restart();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  Wi-Fi Provisioning via WiFiManager
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

void setupWiFiManager() {
  digitalWrite(STATUS_LED, HIGH);

  WiFi.mode(WIFI_STA);

  wifiManager.setConfigPortalTimeout(PORTAL_TIMEOUT);
  wifiManager.setConnectTimeout(15);
  wifiManager.setMinimumSignalQuality(15);
  wifiManager.setTitle("Smart Mandir Pro Setup");
  wifiManager.setDarkMode(true);
  wifiManager.setConfigPortalBlocking(true);

  Serial.println(F("[WIFI] Starting WiFiManager..."));

  bool connected = wifiManager.autoConnect(AP_NAME, AP_PASSWORD);

  if (connected) {
    Serial.printf("[WIFI] Connected! IP: %s\n",
                  WiFi.localIP().toString().c_str());
    state.wifiConnected = true;
    digitalWrite(STATUS_LED, LOW);
  } else {
    Serial.println(F("[WIFI] Portal timed out. Continuing offline..."));
    state.wifiConnected = false;
    digitalWrite(STATUS_LED, LOW);
  }
}

void loopWiFi() {
  bool connected = (WiFi.status() == WL_CONNECTED);

  if (connected && !state.wifiConnected) {
    Serial.printf("[WIFI] Reconnected! IP: %s\n",
                  WiFi.localIP().toString().c_str());
    state.wifiConnected = true;
  } else if (!connected && state.wifiConnected) {
    Serial.println(F("[WIFI] Disconnected. Auto-reconnect active..."));
    state.wifiConnected = false;
    state.mqttConnected = false;
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  MQTT Management
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

void setupMQTT() {
  mqtt.setServer(MQTT_BROKER, MQTT_PORT);
  mqtt.setCallback(mqttCallback);
  mqtt.setBufferSize(512);
}

void loopMQTT() {
  if (!state.wifiConnected)
    return;

  if (!mqtt.connected()) {
    state.mqttConnected = false;

    if (millis() - lastMqttAttempt > MQTT_RECONNECT_MS) {
      Serial.println(F("[MQTT] Attempting connection..."));
      lastMqttAttempt = millis();

      if (mqtt.connect(MQTT_CLIENT, MQTT_USER, MQTT_PASS)) {
        Serial.println(F("[MQTT] Connected to broker!"));
        state.mqttConnected = true;
        mqtt.subscribe(TOPIC_COMMAND);
        publishState(true);
      } else {
        Serial.printf("[MQTT] Failed, rc=%d. Retrying in %lus...\n",
                      mqtt.state(), MQTT_RECONNECT_MS / 1000);
      }
    }
  }
}

// ─── MQTT Incoming Message Handler ──────────────────────────────────────────

void mqttCallback(char *topic, byte *payload, unsigned int length) {
  char msg[256];
  unsigned int copyLen = min(length, (unsigned int)(sizeof(msg) - 1));
  memcpy(msg, payload, copyLen);
  msg[copyLen] = '\0';

  Serial.printf("[MQTT] Received %s: %s\n", topic, msg);

  if (strcmp(topic, TOPIC_COMMAND) == 0) {
    StaticJsonDocument<128> doc;
    DeserializationError err = deserializeJson(doc, msg);

    if (err) {
      Serial.printf("[MQTT] JSON parse error: %s\n", err.c_str());
      return;
    }

    const char *cmd = doc["cmd"] | "";
    int value = doc["value"] | 0;
    handleCommand(cmd, value);
  }
}

// ─── Command Router ─────────────────────────────────────────────────────────

void handleCommand(const char *cmd, int value) {
  Serial.printf("[CMD] Executing: %s (value=%d)\n", cmd, value);

  if (strcmp(cmd, "play") == 0) {
    dfPlay();
  } else if (strcmp(cmd, "pause") == 0) {
    dfPause();
  } else if (strcmp(cmd, "next") == 0) {
    dfNext();
  } else if (strcmp(cmd, "prev") == 0) {
    dfPrev();
  } else if (strcmp(cmd, "volume") == 0) {
    dfSetVolume((uint8_t)constrain(value, VOLUME_MIN, VOLUME_MAX));
  } else if (strcmp(cmd, "play_track") == 0) {
    if (value >= 1 && value <= state.totalTracks) {
      state.currentTrack = value;
      dfPlayer.play(value);
      state.isPlaying = true;
      Serial.printf("[AUDIO] Playing track %d\n", value);
    }
  } else {
    Serial.printf("[CMD] Unknown command: %s\n", cmd);
    return;
  }

  publishState();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  Radar Logic
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

void setupRadar() {
  pinMode(RADAR_PIN, INPUT);
  Serial.println(F("[RADAR] RCWL-0516 initialized on GPIO 14"));
}

void loopRadar() {
  if (millis() - lastRadarRead < RADAR_DEBOUNCE_MS)
    return;
  lastRadarRead = millis();

  bool rawMotion = digitalRead(RADAR_PIN) == HIGH;

  if (rawMotion) {
    radarHighCount++;
  } else {
    radarHighCount = 0;
  }

  bool confirmedMotion = (radarHighCount >= RADAR_CONFIRM_READS);

  if (confirmedMotion && !state.motionDetected) {
    state.motionDetected = true;
    lastMotionTime = millis();

    if (!state.devoteePresent) {
      state.devoteePresent = true;
      state.footfallToday++;
      Serial.printf("[RADAR] Devotee detected! Footfall today: %d\n",
                    state.footfallToday);

      state.currentTrack++;
      if (state.currentTrack > state.totalTracks) {
          state.currentTrack = 1;
      }

      if (!state.isPlaying) {
        dfPlay();
      }

      currentAura = AURA_ARRIVING;
      currentScrollPixel = 0;
      FastLED.setBrightness(200);
      FastLED.clear();

      publishRadarEvent(true);
    }

    publishState();
  }

  if (!rawMotion && state.motionDetected) {
    state.motionDetected = false;
    lastMotionTime = millis();
    publishState();
  }

  if (state.devoteePresent && !state.motionDetected) {
    if (millis() - lastMotionTime > PRAYER_TIMEOUT_MS) {
      state.devoteePresent = false;
      Serial.println(F("[RADAR] Devotee departed. Mandir peaceful."));

      if (state.isPlaying) {
        dfPause();
      }

      currentAura = AURA_LEAVING;
      currentFadeBrightness = 200;

      publishRadarEvent(false);
      publishState();
    }
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  DFPlayer Mini Audio Engine
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

void setupDFPlayer() {
  dfSerial.begin(9600, SERIAL_8N1, DFPLAYER_RX, DFPLAYER_TX);

  Serial.println(F("[AUDIO] Initializing DFPlayer Mini..."));

  if (dfPlayer.begin(dfSerial, /*isACK=*/true, /*doReset=*/true)) {
    Serial.println(F("[AUDIO] DFPlayer Mini online"));
    dfPlayer.setTimeOut(500);
    dfPlayer.volume(state.volume);
    dfPlayer.EQ(DFPLAYER_EQ_NORMAL);
    dfPlayer.outputDevice(DFPLAYER_DEVICE_SD);

    int count = -1;
    for (int attempt = 0; attempt < 3; attempt++) {
      delay(300);
      count = dfPlayer.readFileCounts();
      if (count > 0) {
        state.totalTracks = count;
        Serial.printf("[AUDIO] SD Card: %d tracks found (attempt %d)\n", count, attempt + 1);
        break;
      }
      Serial.printf("[AUDIO] readFileCounts attempt %d returned %d, retrying...\n", attempt + 1, count);
    }
    if (count <= 0) {
      Serial.println(F("[AUDIO] WARNING: Could not read file count. Using default 255."));
    }
  } else {
    Serial.println(F("[AUDIO] DFPlayer init FAILED. Check wiring."));
  }
}

void dfPlay() {
  dfPlayer.play(state.currentTrack);
  state.isPlaying = true;
  Serial.printf("[AUDIO] Playing track %d\n", state.currentTrack);
}

void dfPause() {
  dfPlayer.pause();
  state.isPlaying = false;
  Serial.println(F("[AUDIO] Paused"));
}

void dfNext() {
  state.currentTrack++;
  if (state.currentTrack > state.totalTracks)
    state.currentTrack = 1;
  dfPlayer.play(state.currentTrack);
  state.isPlaying = true;
  Serial.printf("[AUDIO] Next -> Track %d\n", state.currentTrack);
}

void dfPrev() {
  state.currentTrack--;
  if (state.currentTrack < 1)
    state.currentTrack = state.totalTracks;
  dfPlayer.play(state.currentTrack);
  state.isPlaying = true;
  Serial.printf("[AUDIO] Prev -> Track %d\n", state.currentTrack);
}

void dfSetVolume(uint8_t vol) {
  vol = constrain(vol, VOLUME_MIN, VOLUME_MAX);
  state.volume = vol;
  dfPlayer.volume(vol);
  Serial.printf("[AUDIO] Volume -> %d/%d\n", vol, VOLUME_MAX);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  State Publishing
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

bool stateChanged() {
  return (state.isPlaying != lastPublished.isPlaying) ||
         (state.volume != lastPublished.volume) ||
         (state.currentTrack != lastPublished.currentTrack) ||
         (state.motionDetected != lastPublished.motionDetected) ||
         (state.devoteePresent != lastPublished.devoteePresent) ||
         (state.footfallToday != lastPublished.footfallToday);
}

void publishState(bool force) {
  if (!state.mqttConnected)
    return;
  if (!force && !stateChanged())
    return;

  StaticJsonDocument<256> doc;
  doc["playing"] = state.isPlaying;
  doc["volume"] = state.volume;
  doc["track"] = state.currentTrack;
  doc["totalTracks"] = state.totalTracks;
  doc["motion"] = state.motionDetected;
  doc["devotee"] = state.devoteePresent;
  doc["footfall"] = state.footfallToday;
  doc["uptime"] = millis() / 1000;

  char buffer[256];
  size_t len = serializeJson(doc, buffer);

  if (mqtt.publish(TOPIC_STATUS, buffer, true)) {
    Serial.printf("[MQTT] State published (%d bytes)\n", len);
    lastPublished = state;
  }
}

void publishRadarEvent(bool entered) {
  if (!state.mqttConnected)
    return;

  StaticJsonDocument<128> doc;
  doc["event"] = entered ? "devotee_entered" : "devotee_left";
  doc["footfall"] = state.footfallToday;
  doc["ts"] = millis();

  char buffer[128];
  serializeJson(doc, buffer);
  mqtt.publish(TOPIC_RADAR, buffer);

  Serial.printf("[MQTT] Radar event: %s\n", entered ? "entered" : "left");
}

void loopStatusPublish() {
  if (millis() - lastStatusPublish > STATUS_PUBLISH_MS) {
    lastStatusPublish = millis();
    publishState(true);
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  Status LED
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

void loopStatusLED() {
  if (resetBtnWasPressed)
    return;

  if (state.mqttConnected) {
    digitalWrite(STATUS_LED, HIGH);
    return;
  }

  if (state.wifiConnected) {
    if (millis() - lastLedToggle > 250) {
      ledState = !ledState;
      digitalWrite(STATUS_LED, ledState);
      lastLedToggle = millis();
    }
  } else {
    if (millis() - lastLedToggle > LED_BLINK_MS) {
      ledState = !ledState;
      digitalWrite(STATUS_LED, ledState);
      lastLedToggle = millis();
    }
  }
}