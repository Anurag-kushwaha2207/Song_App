import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  mandirMqttService,
  MandirHardwareConfig,
  MandirRadarPayload,
  MandirStatusPayload,
  MqttConnectionStatus,
  loadMandirMqttConfig,
  saveMandirMqttConfig,
} from '../services/mandirMqttService';
import { usePrayer } from './PrayerContext';
import { useAuth } from './AuthContext';
import { useBhajans } from './BhajanContext';

export interface MandirLiveState {
  isPlaying: boolean;
  volume: number;
  currentTrack: number;
  totalTracks: number;
  motionDetected: boolean;
  devoteePresent: boolean;
  footfallToday: number;
  uptimeSeconds: number;
  lastSeenAt: string | null;
}

interface MandirContextType {
  connectionStatus: MqttConnectionStatus;
  connectionError: string | null;
  hardwareAlive: boolean;
  config: MandirHardwareConfig;
  state: MandirLiveState;
  lastRadarEvent: (MandirRadarPayload & { receivedAt: string }) | null;
  recentRadarFeed: (MandirRadarPayload & { receivedAt: string })[];
  autoPlayOnPresence: boolean;
  setAutoPlayOnPresence: (enabled: boolean) => void;
  simulatePresence: (entered: boolean) => void;
  play: () => boolean;
  pause: () => boolean;
  togglePlay: () => boolean;
  next: () => boolean;
  prev: () => boolean;
  setVolume: (vol: number) => boolean;
  playTrack: (trackNumber: number) => boolean;
  reconnect: (newConfig?: MandirHardwareConfig) => void;
  updateConfig: (newConfig: MandirHardwareConfig) => void;
}

const INITIAL_STATE: MandirLiveState = {
  isPlaying: false,
  volume: 17,
  currentTrack: 1,
  totalTracks: 255,
  motionDetected: false,
  devoteePresent: false,
  footfallToday: 0,
  uptimeSeconds: 0,
  lastSeenAt: null,
};

const AUTO_PLAY_PRESENCE_KEY = 'DIVINE_PRESENCE_AUTO_PLAY_ON_PRESENCE';

const MandirContext = createContext<MandirContextType | undefined>(undefined);

export const MandirProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { logHardwarePrayerStart, logHardwarePrayerEnd } = usePrayer();
  const { todayBhajan, playBhajan, stopAudio } = useBhajans();

  const [config, setConfig] = useState<MandirHardwareConfig>(() => loadMandirMqttConfig());
  const [connectionStatus, setConnectionStatus] = useState<MqttConnectionStatus>('disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [state, setState] = useState<MandirLiveState>(INITIAL_STATE);
  const [lastSeenMs, setLastSeenMs] = useState<number | null>(null);
  const [hardwareAlive, setHardwareAlive] = useState<boolean>(false);
  const [lastRadarEvent, setLastRadarEvent] = useState<(MandirRadarPayload & { receivedAt: string }) | null>(null);
  const [recentRadarFeed, setRecentRadarFeed] = useState<(MandirRadarPayload & { receivedAt: string })[]>([]);
  const [autoPlayOnPresence, setAutoPlayOnPresenceState] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(AUTO_PLAY_PRESENCE_KEY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });

  const setAutoPlayOnPresence = useCallback((enabled: boolean) => {
    setAutoPlayOnPresenceState(enabled);
    try {
      localStorage.setItem(AUTO_PLAY_PRESENCE_KEY, String(enabled));
    } catch {
      // ignore storage errors
    }
  }, []);

  // Track active Firestore prayer session started by the hardware radar
  const activeSessionRef = useRef<{ eventId: string; startedAtMs: number } | null>(null);
  const userRef = useRef(user);
  const logStartRef = useRef(logHardwarePrayerStart);
  const logEndRef = useRef(logHardwarePrayerEnd);
  const todayBhajanRef = useRef(todayBhajan);
  const playBhajanRef = useRef(playBhajan);
  const stopAudioRef = useRef(stopAudio);
  const autoPlayOnPresenceRef = useRef(autoPlayOnPresence);
  const prevDevoteePresentRef = useRef(false);

  useEffect(() => {
    userRef.current = user;
    logStartRef.current = logHardwarePrayerStart;
    logEndRef.current = logHardwarePrayerEnd;
    todayBhajanRef.current = todayBhajan;
    playBhajanRef.current = playBhajan;
    stopAudioRef.current = stopAudio;
    autoPlayOnPresenceRef.current = autoPlayOnPresence;
  }, [user, logHardwarePrayerStart, logHardwarePrayerEnd, todayBhajan, playBhajan, stopAudio, autoPlayOnPresence]);

  const handleRadarTransition = useCallback((payload: MandirRadarPayload) => {
    const receivedAt = new Date().toISOString();
    const enriched = { ...payload, receivedAt };
    setLastRadarEvent(enriched);
    setRecentRadarFeed((prev) => [enriched, ...prev].slice(0, 15));

    const entered = payload.event === 'devotee_entered';
    prevDevoteePresentRef.current = entered;

    setState((prev) => ({
      ...prev,
      devoteePresent: entered,
      motionDetected: entered,
      footfallToday: payload.footfall || prev.footfallToday,
      lastSeenAt: receivedAt,
    }));

    // Auto-play / Auto-stop TODAY's saved mobile bhajan based on Mandir presence!
    if (autoPlayOnPresenceRef.current) {
      if (entered) {
        const bhajan = todayBhajanRef.current;
        if (bhajan) {
          playBhajanRef.current(bhajan);
          // If user also assigned a physical DFPlayer SD Card track # for today, trigger it on Mandir speaker!
          if (bhajan.mandirTrackNumber && mandirMqttService.isConnected()) {
            mandirMqttService.sendCommand('play_track', bhajan.mandirTrackNumber);
          }
        }
      } else {
        // Devotee walked away -> STOP mobile song (both HTML5 audio and YouTube modal) immediately!
        stopAudioRef.current();
      }
    }

    // Persist real radar prayer events to Firestore / Local Guest history when signed in
    if (!userRef.current) return;

    if (entered) {
      if (!activeSessionRef.current) {
        const startedAtMs = Date.now();
        logStartRef
          .current?.(payload.footfall)
          .then((eventId) => {
            if (eventId) {
              activeSessionRef.current = { eventId, startedAtMs };
            }
          })
          .catch((err) => console.warn('Failed to log radar entry:', err));
      }
    } else {
      const session = activeSessionRef.current;
      if (session) {
        const durationMinutes = Math.max(
          1,
          Math.round((Date.now() - session.startedAtMs) / 60000)
        );
        activeSessionRef.current = null;
        logEndRef
          .current?.(session.eventId, durationMinutes)
          .catch((err) => console.warn('Failed to complete radar session:', err));
      }
    }
  }, []);

  const simulatePresence = useCallback(
    (entered: boolean) => {
      handleRadarTransition({
        event: entered ? 'devotee_entered' : 'devotee_left',
        footfall: entered ? state.footfallToday + 1 : state.footfallToday,
        ts: Date.now(),
      });
    },
    [handleRadarTransition, state.footfallToday]
  );

  // Periodically evaluate whether the ESP32 itself has published recently (ESP32 publishes every 30s)
  useEffect(() => {
    const checkAlive = () => {
      if (!lastSeenMs) {
        setHardwareAlive(false);
        return;
      }
      setHardwareAlive(Date.now() - lastSeenMs < 75000);
    };
    checkAlive();
    const timer = window.setInterval(checkAlive, 5000);
    return () => window.clearInterval(timer);
  }, [lastSeenMs]);

  const connectWithConfig = useCallback((cfg: MandirHardwareConfig) => {
    setConnectionError(null);
    mandirMqttService.connect(
      {
        onConnectionChange: (status, errMsg) => {
          setConnectionStatus(status);
          setConnectionError(errMsg || null);
        },
        onStatusMessage: (payload: MandirStatusPayload) => {
          const nowMs = Date.now();
          setLastSeenMs(nowMs);
          setHardwareAlive(true);
          const wasPresent = prevDevoteePresentRef.current;
          prevDevoteePresentRef.current = payload.devotee;
          setState({
            isPlaying: payload.playing,
            volume: Math.max(0, Math.min(20, payload.volume)),
            currentTrack: payload.track,
            totalTracks: payload.totalTracks,
            motionDetected: payload.motion,
            devoteePresent: payload.devotee,
            footfallToday: payload.footfall,
            uptimeSeconds: payload.uptime,
            lastSeenAt: new Date(nowMs).toISOString(),
          });
          // Safety sync: if a status packet shows devotee flipped without a radar packet
          if (autoPlayOnPresenceRef.current && wasPresent !== payload.devotee) {
            if (payload.devotee && todayBhajanRef.current) {
              playBhajanRef.current(todayBhajanRef.current);
            } else if (!payload.devotee) {
              stopAudioRef.current();
            }
          }
        },
        onRadarEvent: (payload: MandirRadarPayload) => {
          setLastSeenMs(Date.now());
          setHardwareAlive(true);
          handleRadarTransition(payload);
        },
      },
      cfg
    );
  }, []);

  useEffect(() => {
    connectWithConfig(config);
    return () => {
      mandirMqttService.disconnect();
    };
    // Connect once on mount; explicit reconnect/updateConfig re-establishes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reconnect = useCallback(
    (newConfig?: MandirHardwareConfig) => {
      const target = newConfig || config;
      connectWithConfig(target);
    },
    [config, connectWithConfig]
  );

  const updateConfig = useCallback(
    (newConfig: MandirHardwareConfig) => {
      saveMandirMqttConfig(newConfig);
      setConfig(newConfig);
      connectWithConfig(newConfig);
    },
    [connectWithConfig]
  );

  const play = useCallback(() => {
    const ok = mandirMqttService.sendCommand('play', 0);
    if (ok) setState((prev) => ({ ...prev, isPlaying: true }));
    return ok;
  }, []);

  const pause = useCallback(() => {
    const ok = mandirMqttService.sendCommand('pause', 0);
    if (ok) setState((prev) => ({ ...prev, isPlaying: false }));
    return ok;
  }, []);

  const togglePlay = useCallback(() => {
    return state.isPlaying ? pause() : play();
  }, [state.isPlaying, pause, play]);

  const next = useCallback(() => {
    return mandirMqttService.sendCommand('next', 0);
  }, []);

  const prev = useCallback(() => {
    return mandirMqttService.sendCommand('prev', 0);
  }, []);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(20, Math.round(vol)));
    const ok = mandirMqttService.sendCommand('volume', clamped);
    if (ok) setState((prev) => ({ ...prev, volume: clamped }));
    return ok;
  }, []);

  const playTrack = useCallback((trackNumber: number) => {
    const num = Math.max(1, Math.round(trackNumber));
    const ok = mandirMqttService.sendCommand('play_track', num);
    if (ok) setState((prev) => ({ ...prev, currentTrack: num, isPlaying: true }));
    return ok;
  }, []);

  return (
    <MandirContext.Provider
      value={{
        connectionStatus,
        connectionError,
        hardwareAlive,
        config,
        state,
        lastRadarEvent,
        recentRadarFeed,
        autoPlayOnPresence,
        setAutoPlayOnPresence,
        simulatePresence,
        play,
        pause,
        togglePlay,
        next,
        prev,
        setVolume,
        playTrack,
        reconnect,
        updateConfig,
      }}
    >
      {children}
    </MandirContext.Provider>
  );
};

export const useMandir = () => {
  const ctx = useContext(MandirContext);
  if (!ctx) throw new Error('useMandir must be used within a MandirProvider');
  return ctx;
};
