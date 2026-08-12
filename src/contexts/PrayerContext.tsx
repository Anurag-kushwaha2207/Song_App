import React, { createContext, useContext, useState, useEffect } from 'react';
import { PrayerEvent, AppNotification, UserSettings } from '../types';
import { PrayerService } from '../firebase/services/prayerService';
import { SettingsService } from '../firebase/services/settingsService';
import { NotificationService } from '../firebase/services/notificationService';
import { useAuth } from './AuthContext';

interface PrayerContextType {
  prayerEvents: PrayerEvent[];
  recentEvent: PrayerEvent | null;
  loading: boolean;
  settings: UserSettings | null;
  notifications: AppNotification[];
  triggerIotSimulation: (customTitle?: string) => Promise<PrayerEvent | null>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  refreshHistory: () => Promise<void>;
}

const PrayerContext = createContext<PrayerContextType | undefined>(undefined);

export const PrayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, updateProfileData, profile } = useAuth();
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
  }, [user]);

  const triggerIotSimulation = async (customTitle?: string): Promise<PrayerEvent | null> => {
    if (!user) return null;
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

  const updateSettings = async (updates: Partial<UserSettings>) => {
    if (!user) return;
    const updated = await SettingsService.updateSettings(user.uid, updates);
    setSettings(updated);
  };

  const markNotificationRead = async (id: string) => {
    await NotificationService.markAsRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const refreshHistory = async () => {
    if (!user) return;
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
