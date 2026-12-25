# Divine Presence — Smart Mandir Pro v3.5

A web and mobile-friendly IoT Smart Mandir controller built with **React 19 + Vite + Tailwind CSS + Firebase + MQTT**.

- **Live Deployed App:** https://gen-lang-client-0542533039.web.app
- **Printable QR Sticker:** [smart-mandir-qr.png](./smart-mandir-qr.png) (scan to open the app on any mobile phone — 4G/5G/Wi-Fi, no laptop required!)

---

## Features

- **Live Smart Mandir Pro v3.5 Hardware Control (MQTT):**
  - Real-time connection badge (`LIVE`, `WAITING ESP32`, `CONNECTING`, `OFFLINE`)
  - Remote DFPlayer Mini controls: **Play / Pause / Next / Prev / Volume (0–20) / Direct Track # Jump**
  - Live **Devotee Presence**, **Motion Radar**, **Today's Footfall**, and **Uptime**
- **Automatic Presence Auto-Play & Auto-Stop:**
  - Walk in front of the Mandir → `RCWL-0516` radar detects you → **today's saved bhajan automatically starts** (YouTube link or MP3 on mobile, plus optional SD card track # on the Mandir's DFPlayer speaker!)
  - Walk away from the Mandir → after ~30s timeout → **song automatically stops** and logs the real session duration into Prayer History
  - Includes **Auto-Play on Mandir Presence ON/OFF toggle** and instant **`Test: Samne Gaye (Play)` / `Test: Hat Gaye (Stop)`** buttons
- **Weekly Bhajan Manager (Real Dates + Day & Time Scheduler):**
  - Dynamic current-week calendar (**Mon–Sun** with real dates & `Today` badge)
  - Save a bhajan per day with **direct YouTube link** (auto-extracts thumbnail), optional MP3 URL, optional **Scheduled Time (`HH:MM`)** with auto-play, and optional **Mandir SD Card Track #**
- **Direct YouTube Playback:**
  - Supports `youtube.com/watch?v=...`, `youtu.be/...`, `m.youtube.com`, `music.youtube.com`, `shorts`, and `embed` links (plays directly from YouTube instead of fallback MP3)
- **Printable QR Code Sticker Generator:**
  - Built into **Settings → IoT Hardware Integration → Mandir QR Code Sticker**
  - Generates & downloads a print-ready PNG sticker with golden border for mounting on the Mandir
- **Local Guest Fallback Mode:**
  - Works smoothly even if Firebase Anonymous Sign-In is disabled (`auth/admin-restricted-operation`) by storing sessions/bhajans/history in `localStorage` while keeping MQTT hardware controls 100% live
- **Smooth Ambient Golden Particles:**
  - Deep-indigo + breathing golden aura and drifting golden particles ("boondein") powered by lightweight GPU-composited CSS animations

---

## Hardware Architecture (Smart Mandir Pro v3.5)

Firmware source: [main.ino](./Temple%20by%20Arpan/Temple%20by%20Arpan/Codes/main%20arduino%20code/main.ino)  
Wiring diagram: [Smart_Mandir_Wiring_Diagram_preview.png](./Temple%20by%20Arpan/Temple%20by%20Arpan/Smart_Mandir_Wiring_Diagram_preview.png) | [Wiring Diagram.txt](./Temple%20by%20Arpan/Temple%20by%20Arpan/Codes/Wiring%20Diagram.txt)

| Component | Role |
|---|---|
| **ESP32 DevKit V1** | Main Wi-Fi + MQTT microcontroller (`smartmandir-esp32-001`) |
| **RCWL-0516 Microwave Radar** | Detects devotee presence (even through wood!) on `GPIO 14` |
| **DFPlayer Mini + 2 Speakers (3W, 4–8 Ω)** | Plays MP3 bhajans from micro-SD card (`/mp3/0001.mp3`, etc.) |
| **45× WS2812B RGB LED Strip** | Breathing saffron/gold Divine Aura animation on `GPIO 4` |
| **18650 Li-Ion Battery + MT3608 Booster** | Powers logic at steady 5V (LED strip powered from `VBAT`) |
| **BOOT / Reset Button (`GPIO 0`)** | Hold **5 seconds** to factory-reset saved Wi-Fi credentials |

### Pin-to-Pin Wiring Table

| From (Pin) | To (Pin) | Signal |
|---|---|---|
| Battery (+) | MT3608 `VIN+` & WS2812B `+5V` | `VBAT` (3.7–4.2V) |
| Battery (−) | MT3608 `VIN−` / Common GND rail | `GND` |
| MT3608 `VOUT+` (set to **5.0V** first!) | ESP32 `VIN`, DFPlayer `VCC`, Radar `VIN` | `+5V` |
| MT3608 `VOUT−` | ESP32, DFPlayer, Radar, LED `GND` | Common `GND` |
| ESP32 `D4 (GPIO 4)` | WS2812B `DIN` *(add 330 Ω series resistor)* | LED data |
| ESP32 `TX2 (GPIO 17)` | DFPlayer `RX` *(add 1 kΩ series resistor)* | UART 9600 baud |
| DFPlayer `TX` | ESP32 `RX2 (GPIO 16)` | UART 9600 baud |
| RCWL-0516 `OUT` | ESP32 `D14 (GPIO 14)` | Motion signal (HIGH) |
| DFPlayer `SPK_1` / `SPK_2` | Speaker `+` / `−` *(do NOT tie to GND)* | Audio out |

> **Important:** Always calibrate MT3608 output to **5.0V** with a multimeter *before* connecting the ESP32. All grounds must be tied together (common GND).

---

## Step-by-Step: Hardware ko App se kaise Connect karein

**Bluetooth ya USB cable ki zaroorat nahi hai!** Both the **Smart Mandir (ESP32)** and the **Web/Mobile App** communicate over the Internet through the **EMQX MQTT broker** (`broker.emqx.io`).

```text
[ Smart Mandir (ESP32) ] ──(2.4GHz Wi-Fi + Internet)──► [ broker.emqx.io ] ◄──(Internet)── [ Mobile / Laptop App ]
```

### Step 1: Power ON the Mandir
1. Turn ON the Mandir power switch (18650 battery charged or USB power connected).
2. The **Red power LED** turns ON and the **Blue onboard status LED (`GPIO 2`)** starts blinking.

### Step 2: Reset Old Wi-Fi (if previously connected to someone else's Wi-Fi)
1. On your phone's Wi-Fi list, check if **`Smart Mandir Setup`** appears.
2. If it does **NOT** appear:
   - Press and hold the ESP32 **`BOOT` button (`GPIO 0`)** for **5 seconds**.
   - The Blue LED will blink rapidly **10 times** → saved Wi-Fi credentials are wiped → ESP32 restarts in Setup AP mode.

### Step 3: Connect Mandir to Your 2.4 GHz Wi-Fi
1. On your phone/laptop Wi-Fi settings, connect to **`Smart Mandir Setup`** *(no password)*.
2. A setup portal should open automatically. If it doesn't, open **`http://192.168.4.1`** in your browser.
3. Tap **Configure WiFi**.
4. Select your **2.4 GHz Wi-Fi network** (or mobile hotspot — *do NOT use 5 GHz, ESP32 only supports 2.4 GHz*), enter the password, and tap **Save**.
   - *Note: The portal times out after 120 seconds. If it closes, restart the Mandir and repeat.*

### Step 4: Verify Connection Using the ESP32 Blue LED (`GPIO 2`)

| Blue LED (`GPIO 2`) Pattern | Meaning |
|---|---|
| **Slow blink** (0.5s interval) | Not connected to Wi-Fi yet |
| **Fast blink** (0.25s interval) | Wi-Fi connected, connecting to MQTT broker (`broker.emqx.io:1883`) |
| **Solid ON** (steady light) | **Connected!** Both Wi-Fi & MQTT are live |
| **10 rapid flashes** | Factory reset triggered — rebooting into `Smart Mandir Setup` AP |

### Step 5: Open the App & Confirm Live Link
1. Scan [smart-mandir-qr.png](./smart-mandir-qr.png) or open: **https://gen-lang-client-0542533039.web.app**
2. Tap **Explore as Demo Guest Devotee →** (or sign in via Email OTP / Google).
3. On the **HomeScreen**, look at the badge on the **Smart Mandir Pro v3.5** card:
   - **`WAITING ESP32`** (amber) → App is connected to MQTT broker; waiting for ESP32 heartbeat (ESP32 publishes every 30s).
   - **`LIVE`** (green glowing dot) → **Fully connected!**
4. Test **Play / Pause / Next / Prev / Volume (0–20) / Track # Jump** from the app.
5. Walk in front of the Mandir — the app will show **`Devotee Present • Aura Active`**, increment **`Footfall`**, log a prayer session in **History**, and **auto-play today's saved bhajan**. Walk away (~30s) and it **auto-stops**!

---

## MQTT Protocol Reference

- **ESP32 TCP Broker:** `broker.emqx.io:1883` (`clientId`: `smartmandir-esp32-001`)
- **Web App WebSocket Broker:** `wss://broker.emqx.io:8084/mqtt` *(configurable in **Settings → IoT Hardware Integration**)*

| Topic | Direction | Example Payload |
|---|---|---|
| `mandir/status` *(retained)* | ESP32 → App | `{"playing":true,"volume":17,"track":2,"totalTracks":12,"motion":true,"devotee":true,"footfall":3,"uptime":120}` |
| `mandir/radar` | ESP32 → App | `{"event":"devotee_entered","footfall":3,"ts":12045}` or `"devotee_left"` |
| `mandir/command` | App → ESP32 | `{"cmd":"play","value":0}` (`play`, `pause`, `next`, `prev`, `volume` 0–20, `play_track` 1–N) |

---

## YouTube Links vs Mandir Speaker (SD Card MP3)

- **YouTube links** saved in the Weekly Bhajan Manager play directly in the app's **embedded YouTube player** on your mobile/laptop speaker.
- The **DFPlayer Mini** inside the physical Mandir plays **MP3 files stored on its micro-SD card** (`/mp3/0001.mp3`, `/mp3/0002.mp3`, …).
- To play a specific SD card track automatically on the Mandir speaker when someone walks up, enter that track number in **Mandir SD Card Track # (Optional)** when editing that day's bhajan.

---

## Local Development & Deployment

```bash
# 1. Install dependencies
npm install

# 2. Run locally (port 3005 to avoid colliding with apps on port 3000)
npm run dev

# 3. Typecheck & build production bundle
npm run lint
npm run build

# 4. Deploy to Firebase Hosting
firebase login --reauth
firebase deploy --only hosting --project gen-lang-client-0542533039
```

---

## Troubleshooting

| Issue | Fix |
|---|---|
| `Smart Mandir Setup` Wi-Fi not showing | Hold ESP32 `BOOT` button (`GPIO 0`) for **5 seconds** until Blue LED flashes rapidly 10 times |
| Blue LED keeps blinking fast | Connected to Wi-Fi, check if that Wi-Fi has active Internet access for `broker.emqx.io` |
| App stuck on `WAITING ESP32` | Power-cycle Mandir, confirm Blue LED is **Solid ON**, and tap the Refresh icon on the hardware card |
| `auth/admin-restricted-operation` | Handled automatically via **Local Guest Mode**. To enable cloud sync, turn ON **Anonymous** sign-in in Firebase Console → Authentication → Sign-in method |
| Mobile browser blocks auto-play on first radar event | Keep the app tab open and tap the screen once after loading; browsers then allow automatic playback & stopping |
| `localhost:3000` opens another app | Dev server runs on port **`3005`** (`http://localhost:3005/`) |
| QR sticker doesn't open on other phones | Never encode `localhost` in the QR! Use the deployed HTTPS URL (`https://gen-lang-client-0542533039.web.app`) |
