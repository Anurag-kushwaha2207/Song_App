import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../config';
import { UserSettings } from '../../types';

export class SettingsService {
  static async getSettings(userId: string): Promise<UserSettings> {
    const docRef = doc(db, 'settings', userId);
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      return snap.data() as UserSettings;
    }

    const defaultSettings: UserSettings = {
      userId,
      notificationsEnabled: true,
      darkMode: true,
      language: 'en',
      iotDeviceConnected: true,
      iotDeviceId: 'ESP32_TEMPLE_01',
      iotEndpoint: 'https://api.divinepresence.io/v1/iot/gesture-event',
      spiritualGoalMinutes: 15
    };

    await setDoc(docRef, defaultSettings);
    return defaultSettings;
  }

  static async updateSettings(userId: string, updates: Partial<UserSettings>): Promise<UserSettings> {
    const current = await this.getSettings(userId);
    const updated = { ...current, ...updates };
    const docRef = doc(db, 'settings', userId);
    await setDoc(docRef, updated, { merge: true });
    return updated;
  }
}
