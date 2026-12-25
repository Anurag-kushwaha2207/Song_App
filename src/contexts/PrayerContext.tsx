import React, { createContext, useContext, useState, useEffect } from 'react';
import { PrayerEvent, AppNotification, UserSettings } from '../types';
import { DEFAULT_PRAYER_EVENTS, PrayerService } from '../firebase/services/prayerService';
import { SettingsService } from '../firebase/services/settingsService';
import { NotificationService } from '../firebase/services/notificationService';
import { useAuth } from './AuthContext';

const LOCAL_EVENTS_KEY = 'DIVINE_PRESENCE_LOCAL_PRAYERS';
const LOCAL_SETTINGS_KEY = 'DIVINE_PRESENCE_LOCAL_SETTINGS';
const LOCAL_NOTIFS_KEY = 'DIVINE_PRESENCE_LOCAL_NOTIFS';

function getDefaultLocalEvents(userId: string): PrayerEvent[] {
  return DEFAULT_PRAYER_EVENTS.map((e, i) => ({
    ...e,
    id: `local-seed-${i}`,
    userId,
  }));
}

function getDefaultLocalSettings(userId: string): UserSettings {
  return {
    userId,
    notificationsEnabled: true,
    darkMode: true,
    language: 'en',
    iotDeviceConnected: true,
    iotDeviceId: 'smartmandir-esp32-001',
    iotEndpoint: 'wss://broker.emqx.io:8084/mqtt',
    spiritualGoalMinutes: 15,
  };
}

interface PrayerContextType {
  prayerEvents: PrayerEvent[];
  recentEvent: PrayerEvent | null;
  loading: boolean;
  settings: UserSettings | null;
  notifications: AppNotification[];
  triggerIotSimulation: (customTitle?: string) => Promise<PrayerEvent | null>;
  logHardwarePrayerStart: (footfall?: number) => Promise<string | null>;
  logHardwarePrayerEnd: (eventId: string, durationMinutes: number) => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  refreshHistory: () => Promise<void>;
}

const PrayerContext = createContext<PrayerContextType | undefined>(undefined);

export const PrayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLocalGuest, updateProfileData, profile } = useAuth();
  const [prayerEvents, setPrayerEvents] = useState<PrayerEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const recentEvent = prayerEvents.length > 0 ? prayerEvents[0] : null;

  useEffect(() => {
    if (!user) {
      setPrayerEvents([]);
      setSettings(null);
      setNotifications([]);
      setLoading(false);
      return;
    }

    if (isLocalGuest) {
      try {
        const savedEvents = localStorage.getItem(LOCAL_EVENTS_KEY);
        setPrayerEvents(savedEvents ? JSON.parse(savedEvents) : getDefaultLocalEvents(user.uid));
      } catch {
        setPrayerEvents(getDefaultLocalEvents(user.uid));
      }
      try {
        const savedSettings = localStorage.getItem(LOCAL_SETTINGS_KEY);
        setSettings(savedSettings ? JSON.parse(savedSettings) : getDefaultLocalSettings(user.uid));
      } catch {
        setSettings(getDefaultLocalSettings(user.uid));
      }
      try {
        const savedNotifs = localStorage.getItem(LOCAL_NOTIFS_KEY);
        setNotifications(savedNotifs ? JSON.parse(savedNotifs) : []);
      } catch {
        setNotifications([]);
      }
      setLoading(false);
      return;
    }

    setLoading(true);

    // Initial settings & notifications fetch
    SettingsService.getSettings(user.uid).then(setSettings);
    NotificationService.getUserNotifications(user.uid).then(setNotifications);

    // Real-time Firestore snapshot listener for prayer events
    const unsubscribe = PrayerService.listenPrayerEvents(user.uid, (events) => {
      setPrayerEvents(events);
      setLoading(false);
    });

    // Fallback one-time history fetch
    PrayerService.getPrayerHistory(user.uid).then(events => {
      if (events.length > 0) setPrayerEvents(events);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, isLocalGuest]);

  const persistLocalEvents = (events: PrayerEvent[]) => {
    try {
      localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(events));
    } catch {
      // ignore storage errors
    }
  };

  const persistLocalNotifs = (notifs: AppNotification[]) => {
    try {
      localStorage.setItem(LOCAL_NOTIFS_KEY, JSON.stringify(notifs));
    } catch {
      // ignore storage errors
    }
  };

  const triggerIotSimulation = async (customTitle?: string): Promise<PrayerEvent | null> => {
    if (!user) return null;

    if (isLocalGuest) {
      const now = new Date().toISOString();
      const newEvent: PrayerEvent = {
        id: `local-${Date.now()}`,
        userId: user.uid,
        title: customTitle || 'IoT Prayer Detected (Folded Hands)',
        durationMinutes: Math.floor(Math.random() * 10) + 5,
        detectedAt: now,
        status: 'Success',
        deviceSource: 'Smart Mandir Pro v3.5 (Test Simulator)',
        gestureType: 'Folded Hands (Namaste)',
        createdAt: now
      };
      setPrayerEvents(prev => {
        const next = [newEvent, ...prev];
        persistLocalEvents(next);
        return next;
      });
      const newNotif: AppNotification = {
        id: `notif-${Date.now()}`,
        userId: user.uid,
        title: 'IoT Gesture Detected',
        body: `Test event logged: ${newEvent.title} (${newEvent.durationMinutes} mins)`,
        type: 'prayer_detected',
        isRead: false,
        createdAt: now
      };
      setNotifications(prev => {
        const next = [newNotif, ...prev];
        persistLocalNotifs(next);
        return next;
      });
      if (profile?.stats) {
        await updateProfileData({
          stats: { ...profile.stats, totalPrayers: (profile.stats.totalPrayers || 0) + 1 }
        });
      }
      return newEvent;
    }

    const newEvent = await PrayerService.triggerSimulatedIotEvent(user.uid, customTitle);
    
    // Add local notification
    const newNotif = await NotificationService.addNotification(
      user.uid,
      "IoT Gesture Detected",
      `Place of Worship sensor registered prayer gesture: ${newEvent.title} (${newEvent.durationMinutes} mins)`,
      "prayer_detected"
    );

    setNotifications(prev => [newNotif, ...prev]);

    // Update user stats in profile
    if (profile?.stats) {
      await updateProfileData({
        stats: {
          ...profile.stats,
          totalPrayers: (profile.stats.totalPrayers || 0) + 1,
          daysMindful: (profile.stats.daysMindful || 0) + (Math.random() > 0.5 ? 1 : 0)
        }
      });
    }

    return newEvent;
  };

  const logHardwarePrayerStart = async (footfall?: number): Promise<string | null> => {
    if (!user) return null;

    if (isLocalGuest) {
      const now = new Date().toISOString();
      const id = `radar-${Date.now()}`;
      const newEvent: PrayerEvent = {
        id,
        userId: user.uid,
        title: footfall ? `Smart Mandir Prayer (#${footfall} today)` : 'Smart Mandir Prayer Detected',
        durationMinutes: 1,
        detectedAt: now,
        status: 'In Progress',
        deviceSource: 'Smart Mandir Pro v3.5 (ESP32 + RCWL-0516)',
        gestureType: 'Radar Presence Detected',
        createdAt: now
      };
      setPrayerEvents(prev => {
        const next = [newEvent, ...prev];
        persistLocalEvents(next);
        return next;
      });
      const newNotif: AppNotification = {
        id: `notif-${Date.now()}`,
        userId: user.uid,
        title: 'Devotee Detected at Mandir',
        body: `RCWL-0516 radar sensed presence${footfall ? ` (footfall #${footfall} today)` : ''}. Auto-playing bhajan on DFPlayer.`,
        type: 'prayer_detected',
        isRead: false,
        createdAt: now
      };
      setNotifications(prev => {
        const next = [newNotif, ...prev];
        persistLocalNotifs(next);
        return next;
      });
      return id;
    }

    const newEvent = await PrayerService.logHardwarePrayerStart(user.uid, footfall);

    const newNotif = await NotificationService.addNotification(
      user.uid,
      "Devotee Detected at Mandir",
      `RCWL-0516 radar sensed presence${footfall ? ` (footfall #${footfall} today)` : ''}. Auto-playing bhajan on DFPlayer.`,
      "prayer_detected"
    );
    setNotifications(prev => [newNotif, ...prev]);

    if (profile?.stats) {
      await updateProfileData({
        stats: {
          ...profile.stats,
          totalPrayers: (profile.stats.totalPrayers || 0) + 1
        }
      });
    }

    return newEvent.id || null;
  };

  const logHardwarePrayerEnd = async (eventId: string, durationMinutes: number): Promise<void> => {
    if (isLocalGuest) {
      setPrayerEvents(prev => {
        const next = prev.map(e =>
          e.id === eventId
            ? { ...e, status: 'Completed' as const, durationMinutes: Math.max(1, durationMinutes) }
            : e
        );
        persistLocalEvents(next);
        return next;
      });
      return;
    }
    await PrayerService.logHardwarePrayerEnd(eventId, durationMinutes);
  };

  const updateSettings = async (updates: Partial<UserSettings>) => {
    if (!user) return;
    if (isLocalGuest) {
      const updated = { ...(settings || getDefaultLocalSettings(user.uid)), ...updates };
      setSettings(updated);
      try {
        localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return;
    }
    const updated = await SettingsService.updateSettings(user.uid, updates);
    setSettings(updated);
  };

  const markNotificationRead = async (id: string) => {
    if (isLocalGuest) {
      setNotifications(prev => {
        const next = prev.map(n => n.id === id ? { ...n, isRead: true } : n);
        persistLocalNotifs(next);
        return next;
      });
      return;
    }
    await NotificationService.markAsRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const refreshHistory = async () => {
    if (!user) return;
    if (isLocalGuest) return;
    const history = await PrayerService.getPrayerHistory(user.uid);
    setPrayerEvents(history);
  };

  return (
    <PrayerContext.Provider value={{
      prayerEvents,
      recentEvent,
      loading,
      settings,
      notifications,
      triggerIotSimulation,
      logHardwarePrayerStart,
      logHardwarePrayerEnd,
      updateSettings,
      markNotificationRead,
      refreshHistory
    }}>
      {children}
    </PrayerContext.Provider>
  );
};

export const usePrayer = () => {
  const context = useContext(PrayerContext);
  if (!context) throw new Error('usePrayer must be used within a PrayerProvider');
  return context;
};
