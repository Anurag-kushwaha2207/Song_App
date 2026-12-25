import mqtt, { MqttClient } from 'mqtt';

export const DEFAULT_MQTT_CONFIG = {
  brokerUrl: 'wss://broker.emqx.io:8084/mqtt',
  topicStatus: 'mandir/status',
  topicCommand: 'mandir/command',
  topicRadar: 'mandir/radar',
};

export interface MandirHardwareConfig {
  brokerUrl: string;
  topicStatus: string;
  topicCommand: string;
  topicRadar: string;
}

export interface MandirStatusPayload {
  playing: boolean;
  volume: number;
  track: number;
  totalTracks: number;
  motion: boolean;
  devotee: boolean;
  footfall: number;
  uptime: number;
}

export interface MandirRadarPayload {
  event: 'devotee_entered' | 'devotee_left';
  footfall: number;
  ts: number;
}

export type MandirCommandType =
  | 'play'
  | 'pause'
  | 'next'
  | 'prev'
  | 'volume'
  | 'play_track';

export type MqttConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'error';

export interface MandirMqttCallbacks {
  onConnectionChange?: (status: MqttConnectionStatus, errorMessage?: string) => void;
  onStatusMessage?: (status: MandirStatusPayload) => void;
  onRadarEvent?: (event: MandirRadarPayload) => void;
}

const STORAGE_KEY = 'DIVINE_PRESENCE_MQTT_CONFIG';

export function loadMandirMqttConfig(): MandirHardwareConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        brokerUrl: parsed.brokerUrl || DEFAULT_MQTT_CONFIG.brokerUrl,
        topicStatus: parsed.topicStatus || DEFAULT_MQTT_CONFIG.topicStatus,
        topicCommand: parsed.topicCommand || DEFAULT_MQTT_CONFIG.topicCommand,
        topicRadar: parsed.topicRadar || DEFAULT_MQTT_CONFIG.topicRadar,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_MQTT_CONFIG };
}

export function saveMandirMqttConfig(config: MandirHardwareConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

class MandirMqttService {
  private client: MqttClient | null = null;
  private config: MandirHardwareConfig = loadMandirMqttConfig();
  private callbacks: MandirMqttCallbacks = {};

  connect(callbacks: MandirMqttCallbacks, overrideConfig?: MandirHardwareConfig): void {
    this.disconnect();
    this.callbacks = callbacks;
    this.config = overrideConfig ? { ...overrideConfig } : loadMandirMqttConfig();

    const clientId = `divine-presence-${Math.random().toString(16).slice(2, 10)}`;
    this.callbacks.onConnectionChange?.('connecting');

    try {
      this.client = mqtt.connect(this.config.brokerUrl, {
        clientId,
        keepalive: 60,
        protocolId: 'MQTT',
        protocolVersion: 4,
        clean: true,
        reconnectPeriod: 5000,
        connectTimeout: 15000,
      });

      this.client.on('connect', () => {
        this.callbacks.onConnectionChange?.('connected');
        this.client?.subscribe(
          [this.config.topicStatus, this.config.topicRadar],
          { qos: 0 },
          (err) => {
            if (err) {
              this.callbacks.onConnectionChange?.('error', `Subscribe failed: ${err.message}`);
            }
          }
        );
      });

      this.client.on('reconnect', () => {
        this.callbacks.onConnectionChange?.('connecting');
      });

      this.client.on('offline', () => {
        this.callbacks.onConnectionChange?.('disconnected');
      });

      this.client.on('close', () => {
        this.callbacks.onConnectionChange?.('disconnected');
      });

      this.client.on('error', (err) => {
        this.callbacks.onConnectionChange?.('error', err.message || 'MQTT connection error');
      });

      this.client.on('message', (topic, message) => {
        try {
          const text = message.toString();
          const data = JSON.parse(text);

          if (topic === this.config.topicStatus) {
            this.callbacks.onStatusMessage?.({
              playing: Boolean(data.playing),
              volume: typeof data.volume === 'number' ? data.volume : 17,
              track: typeof data.track === 'number' ? data.track : 1,
              totalTracks: typeof data.totalTracks === 'number' ? data.totalTracks : 255,
              motion: Boolean(data.motion),
              devotee: Boolean(data.devotee),
              footfall: typeof data.footfall === 'number' ? data.footfall : 0,
              uptime: typeof data.uptime === 'number' ? data.uptime : 0,
            });
          } else if (topic === this.config.topicRadar) {
            if (data.event === 'devotee_entered' || data.event === 'devotee_left') {
              this.callbacks.onRadarEvent?.({
                event: data.event,
                footfall: typeof data.footfall === 'number' ? data.footfall : 0,
                ts: typeof data.ts === 'number' ? data.ts : Date.now(),
              });
            }
          }
        } catch (parseErr) {
          console.warn('[SmartMandir MQTT] Invalid JSON message on', topic, parseErr);
        }
      });
    } catch (err: any) {
      this.callbacks.onConnectionChange?.('error', err?.message || 'Failed to initialize MQTT');
    }
  }

  disconnect(): void {
    if (this.client) {
      try {
        this.client.removeAllListeners();
        this.client.end(true);
      } catch {
        // ignore close errors
      }
      this.client = null;
    }
  }

  sendCommand(cmd: MandirCommandType, value: number = 0): boolean {
    if (!this.client || !this.client.connected) {
      return false;
    }
    const payload = JSON.stringify({
      cmd,
      value: Math.round(Number(value) || 0),
    });
    this.client.publish(this.config.topicCommand, payload);
    return true;
  }

  isConnected(): boolean {
    return Boolean(this.client?.connected);
  }

  getConfig(): MandirHardwareConfig {
    return { ...this.config };
  }
}

export const mandirMqttService = new MandirMqttService();
