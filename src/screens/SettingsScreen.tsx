import React, { useState, useEffect } from 'react';
import { Bell, Moon, Sun, Globe, Info, Shield, Cpu, ArrowLeft, Check, Youtube, HardDrive, WifiOff, Trash2, RefreshCw } from 'lucide-react';
import { usePrayer } from '../contexts/PrayerContext';
import { useTheme } from '../contexts/ThemeContext';
import { useMandir } from '../contexts/MandirContext';
import { GlassCard } from '../components/common/GlassCard';
import { MandirQrCard } from '../components/prayer/MandirQrCard';
import { getAllOfflineTracks, deleteOfflineAudio, OfflineTrack } from '../utils/offlineStorage';

interface SettingsScreenProps {
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack }) => {
  const { settings, updateSettings } = usePrayer();
  const { darkMode, toggleDarkMode, language, setLanguage } = useTheme();
  const {
    connectionStatus,
    connectionError,
    hardwareAlive,
    config: mqttConfig,
    state: mandirState,
    updateConfig: updateMqttConfig,
    reconnect: reconnectMqtt,
  } = useMandir();

  const [notifications, setNotifications] = useState(settings?.notificationsEnabled ?? true);
  const [youtubeApiKey, setYoutubeApiKey] = useState<string>(() => localStorage.getItem('YOUTUBE_API_KEY') || '');
  const [keySaved, setKeySaved] = useState(false);
  const [brokerInput, setBrokerInput] = useState(mqttConfig.brokerUrl);
  const [mqttSaved, setMqttSaved] = useState(false);
  const [offlineTracks, setOfflineTracks] = useState<OfflineTrack[]>([]);
  const [showAbout, setShowAbout] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    loadOfflineTracks();
  }, []);

  const loadOfflineTracks = async () => {
    const tracks = await getAllOfflineTracks();
    setOfflineTracks(tracks);
  };

  const handleToggleNotifications = async () => {
    const nextVal = !notifications;
    setNotifications(nextVal);
    await updateSettings({ notificationsEnabled: nextVal });
  };

  const handleSaveYoutubeKey = () => {
    localStorage.setItem('YOUTUBE_API_KEY', youtubeApiKey.trim());
    setKeySaved(true);
    setTimeout(() => setKeySaved(false), 3000);
  };

  const handleDeleteOfflineTrack = async (id: string) => {
    await deleteOfflineAudio(id);
    await loadOfflineTracks();
  };

  return (
    <div className="space-y-6 pt-2 pb-24 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="font-['EB_Garamond'] text-2xl font-semibold text-amber-100">
          Settings & Media Options
        </h2>
        <div className="w-9" />
      </div>

      {/* App Preferences */}
      <section className="space-y-3">
        <h3 className="font-['Plus_Jakarta_Sans'] font-semibold text-xs uppercase tracking-wider text-amber-300 px-1">
          Preferences
        </h3>

        <div className="space-y-2">
          {/* Notifications */}
          <GlassCard className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-amber-300" />
              <div>
                <span className="text-sm font-medium text-slate-100 block">Push Notifications</span>
                <span className="text-xs text-slate-400">Receive alerts when prayer gesture is detected</span>
              </div>
            </div>
            <button
              onClick={handleToggleNotifications}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                notifications ? 'bg-amber-400' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                  notifications ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </GlassCard>

          {/* Dark Mode */}
          <GlassCard className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {darkMode ? (
                <Moon className="w-5 h-5 text-amber-300" />
              ) : (
                <Sun className="w-5 h-5 text-amber-300" />
              )}
              <div>
                <span className="text-sm font-medium text-slate-100 block">Appearance Theme</span>
                <span className="text-xs text-slate-400">
                  {darkMode ? 'Ethereal Sanctuary (Dark)' : 'Celestial Light'}
                </span>
              </div>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                darkMode ? 'bg-amber-400' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                  darkMode ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </GlassCard>

          {/* Language Selector */}
          <GlassCard className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-amber-300" />
              <div>
                <span className="text-sm font-medium text-slate-100 block">App Language</span>
                <span className="text-xs text-slate-400">Select preferred liturgical language</span>
              </div>
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-[#131b2e] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-amber-300 focus:outline-none"
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिंदी)</option>
              <option value="sa">Sanskrit (संस्कृतम्)</option>
              <option value="ta">Tamil (தமிழ்)</option>
              <option value="te">Telugu (తెలుగు)</option>
            </select>
          </GlassCard>
        </div>
      </section>

      {/* YouTube API Configuration */}
      <section className="space-y-3">
        <h3 className="font-['Plus_Jakarta_Sans'] font-semibold text-xs uppercase tracking-wider text-amber-300 px-1 flex items-center gap-1.5">
          <Youtube className="w-4 h-4 text-red-500" />
          <span>YouTube API Settings (Optional)</span>
        </h3>

        <GlassCard className="p-4 space-y-3 border-red-500/20">
          <div>
            <label className="block text-xs font-medium text-slate-200 mb-1">
              YouTube Data API v3 Key
            </label>
            <p className="text-[11px] text-slate-400 mb-2">
              (Optional) Add your Google Cloud YouTube API Key to search and auto-fetch video details directly. Standard YouTube URLs work even without a key!
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                value={youtubeApiKey}
                onChange={(e) => setYoutubeApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-100 focus:border-amber-400 focus:outline-none font-mono"
              />
              <button
                onClick={handleSaveYoutubeKey}
                className="px-4 py-2 bg-amber-400 text-slate-950 rounded-xl text-xs font-bold hover:bg-amber-300 transition-all flex items-center gap-1"
              >
                {keySaved ? <Check className="w-4 h-4 text-emerald-950" /> : 'Save Key'}
              </button>
            </div>
            {keySaved && (
              <span className="text-[11px] text-emerald-400 font-semibold block mt-1">
                ✓ YouTube API Key Saved locally!
              </span>
            )}
          </div>
        </GlassCard>
      </section>

      {/* Offline Audio Storage Manager */}
      <section className="space-y-3">
        <h3 className="font-['Plus_Jakarta_Sans'] font-semibold text-xs uppercase tracking-wider text-amber-300 px-1 flex items-center gap-1.5">
          <WifiOff className="w-4 h-4 text-emerald-400" />
          <span>Offline Saved Songs ({offlineTracks.length})</span>
        </h3>

        <GlassCard className="p-4 space-y-3 border-emerald-500/20">
          <p className="text-xs text-slate-300 leading-relaxed">
            These songs are saved directly inside your browser storage. You can play them anytime without internet connection.
          </p>

          {offlineTracks.length === 0 ? (
            <div className="text-center p-4 bg-white/5 rounded-xl border border-white/5 text-xs text-slate-400 italic">
              No offline songs downloaded yet. Open any bhajan audio player and click "Download MP3" to save it for offline playback!
            </div>
          ) : (
            <div className="space-y-2">
              {offlineTracks.map((track) => (
                <div
                  key={track.id}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-amber-300" />
                    <div>
                      <span className="font-semibold text-slate-200 block">{track.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {(track.sizeBytes / (1024 * 1024)).toFixed(2)} MB &bull; Saved {new Date(track.downloadedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteOfflineTrack(track.id)}
                    className="p-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-colors"
                    title="Delete offline audio"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </section>

      {/* IoT Device Architecture */}
      <section className="space-y-3">
        <h3 className="font-['Plus_Jakarta_Sans'] font-semibold text-xs uppercase tracking-wider text-amber-300 px-1">
          IoT Hardware Integration
        </h3>

        <GlassCard className="p-4 space-y-3 border-amber-400/30">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Cpu className="w-5 h-5 text-amber-300" />
              <div>
                <span className="text-sm font-semibold text-slate-100 block">
                  Smart Mandir Pro v3.5 (ESP32)
                </span>
                <span
                  className={`text-xs font-medium ${
                    connectionStatus === 'connected'
                      ? hardwareAlive
                        ? 'text-emerald-400'
                        : 'text-amber-300'
                      : connectionStatus === 'connecting'
                      ? 'text-sky-300'
                      : 'text-rose-400'
                  }`}
                >
                  {connectionStatus === 'connected'
                    ? hardwareAlive
                      ? 'Live: MQTT Broker & ESP32 Active'
                      : 'MQTT Connected (waiting for ESP32 heartbeat)'
                    : connectionStatus === 'connecting'
                    ? 'Connecting to MQTT Broker...'
                    : `Offline${connectionError ? ` — ${connectionError}` : ''}`}
                </span>
              </div>
            </div>
            <button
              onClick={() => reconnectMqtt()}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-amber-300 transition-colors"
              title="Reconnect MQTT"
            >
              <RefreshCw className={`w-4 h-4 ${connectionStatus === 'connecting' ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="p-3 bg-white/5 rounded-xl space-y-1.5 text-xs font-mono text-slate-300 border border-white/5">
            <div className="flex justify-between">
              <span className="text-slate-500">Client ID:</span>
              <span className="text-amber-300">smartmandir-esp32-001</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Radar Sensor:</span>
              <span className="text-slate-200">RCWL-0516 (GPIO 14)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Audio Engine:</span>
              <span className="text-slate-200">DFPlayer Mini (TX17/RX16)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">LED Strip:</span>
              <span className="text-slate-200">45x WS2812B (GPIO 4)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Topics:</span>
              <span className="text-emerald-300 text-right">{mqttConfig.topicStatus} | {mqttConfig.topicCommand} | {mqttConfig.topicRadar}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Last Heartbeat:</span>
              <span className="text-amber-200">
                {mandirState.lastSeenAt ? new Date(mandirState.lastSeenAt).toLocaleTimeString() : 'Not seen yet'}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-slate-300">
              MQTT WebSocket Broker URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={brokerInput}
                onChange={(e) => setBrokerInput(e.target.value)}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-100 focus:border-amber-400 focus:outline-none font-mono"
              />
              <button
                onClick={() => {
                  updateMqttConfig({ ...mqttConfig, brokerUrl: brokerInput.trim() });
                  setMqttSaved(true);
                  setTimeout(() => setMqttSaved(false), 2500);
                }}
                className="px-3.5 py-2 bg-amber-400 text-slate-950 rounded-xl text-xs font-bold hover:bg-amber-300 transition-all"
              >
                {mqttSaved ? <Check className="w-4 h-4" /> : 'Save'}
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Printable QR Code Sticker for Mandir */}
        <MandirQrCard />
      </section>

      {/* About & Legal */}
      <section className="space-y-3">
        <h3 className="font-['Plus_Jakarta_Sans'] font-semibold text-xs uppercase tracking-wider text-amber-300 px-1">
          Information & Privacy
        </h3>

        <div className="space-y-2">
          <GlassCard
            onClick={() => setShowAbout(true)}
            className="p-4 flex items-center justify-between hover:bg-white/5 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Info className="w-5 h-5 text-amber-300" />
              <span className="text-sm font-medium text-slate-100">About Divine Presence</span>
            </div>
            <span className="text-xs text-slate-400">v1.0.0</span>
          </GlassCard>

          <GlassCard
            onClick={() => setShowPrivacy(true)}
            className="p-4 flex items-center justify-between hover:bg-white/5 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-amber-300" />
              <span className="text-sm font-medium text-slate-100">Privacy Policy</span>
            </div>
            <span className="text-xs text-slate-400">Protected</span>
          </GlassCard>
        </div>
      </section>

      {/* About Modal */}
      {showAbout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-md bg-[#131b2e] border border-amber-400/30 rounded-3xl p-6 text-slate-100 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-['EB_Garamond'] text-xl font-semibold text-amber-100">
                About Divine Presence
              </h3>
              <button
                onClick={() => setShowAbout(false)}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Divine Presence is an inclusive, peaceful cross-platform application designed to connect IoT prayer gesture detection hardware with personal daily devotional practices. It seamlessly integrates Firebase Firestore, EmailJS OTP, and curated weekly bhajans.
            </p>
            <button
              onClick={() => setShowAbout(false)}
              className="w-full py-2.5 rounded-full bg-amber-400 text-slate-950 font-semibold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Privacy Modal */}
      {showPrivacy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-md bg-[#131b2e] border border-amber-400/30 rounded-3xl p-6 text-slate-100 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-['EB_Garamond'] text-xl font-semibold text-amber-100">
                Privacy & Data Security
              </h3>
              <button
                onClick={() => setShowPrivacy(false)}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Your prayer detection records and devotional settings are securely stored in your personal Firebase Firestore instance with standard security rules. We do not sell or share personal reflection data.
            </p>
            <button
              onClick={() => setShowPrivacy(false)}
              className="w-full py-2.5 rounded-full bg-amber-400 text-slate-950 font-semibold text-xs"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
