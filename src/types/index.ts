export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  language?: string;
  createdAt: string;
  updatedAt: string;
  stats?: {
    daysMindful: number;
    totalPrayers: number;
    totalBhajans: number;
  };
}

export type WeekDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface Bhajan {
  id?: string;
  userId: string;
  dayOfWeek: WeekDay;
  title: string;
  singer: string;
  youtubeUrl: string;
  audioUrl: string;
  imageUrl: string;
  description: string;
  scheduledTime?: string; // 24h "HH:MM" e.g. "07:00" or "18:30"
  autoPlayEnabled?: boolean;
  mandirTrackNumber?: number; // Optional DFPlayer SD card track # (1-255)
  createdTime: string;
  updatedTime: string;
}

export interface PrayerEvent {
  id?: string;
  userId: string;
  title: string;
  durationMinutes: number;
  detectedAt: string; // ISO string or formatted time
  status: 'Success' | 'Calm State' | 'In Progress' | 'Completed';
  deviceSource: string; // e.g., 'ESP32 IoT Sensor', 'Manual Trigger'
  gestureType: string; // e.g., 'Folded Hands (Namaste)', 'Meditation Posture'
  createdAt: string;
}

export interface UserSettings {
  id?: string;
  userId: string;
  notificationsEnabled: boolean;
  darkMode: boolean;
  language: string;
  iotDeviceConnected: boolean;
  iotDeviceId: string;
  iotEndpoint?: string;
  spiritualGoalMinutes?: number;
}

export interface AppNotification {
  id?: string;
  userId: string;
  title: string;
  body: string;
  type: 'prayer_detected' | 'bhajan_reminder' | 'system';
  isRead: boolean;
  createdAt: string;
}
