import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc,
  updateDoc,
  doc,
  orderBy, 
  onSnapshot,
  limit,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../config';
import { PrayerEvent } from '../../types';

export const DEFAULT_PRAYER_EVENTS: Omit<PrayerEvent, 'userId'>[] = [
  {
    title: 'Evening Sandhya Prayer',
    durationMinutes: 10,
    detectedAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
    status: 'Success',
    deviceSource: 'ESP32 IoT Temple Sensor #01',
    gestureType: 'Folded Hands (Namaste)',
    createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString()
  },
  {
    title: 'Morning Meditation & Arati',
    durationMinutes: 15,
    detectedAt: new Date(Date.now() - 3600 * 1000 * 18).toISOString(),
    status: 'Success',
    deviceSource: 'ESP32 IoT Temple Sensor #01',
    gestureType: 'Folded Hands (Namaste)',
    createdAt: new Date(Date.now() - 3600 * 1000 * 18).toISOString()
  },
  {
    title: 'Gratitude Reflection Session',
    durationMinutes: 5,
    detectedAt: new Date(Date.now() - 3600 * 1000 * 28).toISOString(),
    status: 'Calm State',
    deviceSource: 'ESP32 IoT Temple Sensor #01',
    gestureType: 'Meditation Posture',
    createdAt: new Date(Date.now() - 3600 * 1000 * 28).toISOString()
  },
  {
    title: 'Brahma Muhurta Silence',
    durationMinutes: 20,
    detectedAt: new Date(Date.now() - 3600 * 1000 * 42).toISOString(),
    status: 'Success',
    deviceSource: 'ESP32 IoT Temple Sensor #01',
    gestureType: 'Folded Hands (Namaste)',
    createdAt: new Date(Date.now() - 3600 * 1000 * 42).toISOString()
  }
];

export class PrayerService {
  /**
   * Listens for real-time prayer detection events for the given user.
   * Callback triggers whenever a new IoT gesture event is registered in Firestore.
   */
  static listenPrayerEvents(userId: string, callback: (events: PrayerEvent[]) => void) {
    const colRef = collection(db, 'prayerEvents');
    const q = query(
      colRef, 
      where('userId', '==', userId), 
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    return onSnapshot(q, (snapshot) => {
      const events: PrayerEvent[] = [];
      snapshot.forEach(docSnap => {
        events.push({ id: docSnap.id, ...docSnap.data() } as PrayerEvent);
      });
      callback(events);
    }, (err) => {
      console.warn("Firestore snapshot listener error (indexes building or fallback):", err);
    });
  }

  /**
   * Fetches the complete prayer history records from Firestore
   */
  static async getPrayerHistory(userId: string): Promise<PrayerEvent[]> {
    try {
      const colRef = collection(db, 'prayerEvents');
      const q = query(
        colRef, 
        where('userId', '==', userId), 
        orderBy('createdAt', 'desc')
      );
      const snap = await getDocs(q);

      const events: PrayerEvent[] = [];
      snap.forEach(docSnap => {
        events.push({ id: docSnap.id, ...docSnap.data() } as PrayerEvent);
      });

      if (events.length === 0) {
        // Seed default events if empty
        const seeded: PrayerEvent[] = [];
        for (const seed of DEFAULT_PRAYER_EVENTS) {
          const docRef = await addDoc(colRef, {
            ...seed,
            userId
          });
          seeded.push({ ...seed, id: docRef.id, userId });
        }
        return seeded;
      }

      return events;
    } catch (e) {
      console.error('Error fetching prayer history:', e);
      return [];
    }
  }

  /**
   * Placeholder for future IoT API sync functionality
   */
  static async syncFirebase(): Promise<{ status: string; syncedAt: string }> {
    return {
      status: "Synced",
      syncedAt: new Date().toISOString()
    };
  }

  /**
   * Triggers a simulated IoT Prayer Detection event (for testing & demonstration in UI)
   */
  static async triggerSimulatedIotEvent(userId: string, customTitle?: string): Promise<PrayerEvent> {
    const colRef = collection(db, 'prayerEvents');
    const now = new Date().toISOString();
    
    const eventData: Omit<PrayerEvent, 'id'> = {
      userId,
      title: customTitle || 'IoT Prayer Detected (Folded Hands)',
      durationMinutes: Math.floor(Math.random() * 10) + 5,
      detectedAt: now,
      status: 'Success',
      deviceSource: 'ESP32 IoT Sensor #01',
      gestureType: 'Folded Hands (Namaste)',
      createdAt: now
    };

    const docRef = await addDoc(colRef, eventData);
    return { id: docRef.id, ...eventData };
  }

  /**
   * Logs a real prayer session started by Smart Mandir Pro v3.5 RCWL-0516 radar
   */
  static async logHardwarePrayerStart(userId: string, footfall?: number): Promise<PrayerEvent> {
    const colRef = collection(db, 'prayerEvents');
    const now = new Date().toISOString();

    const eventData: Omit<PrayerEvent, 'id'> = {
      userId,
      title: footfall ? `Smart Mandir Prayer (#${footfall} today)` : 'Smart Mandir Prayer Detected',
      durationMinutes: 1,
      detectedAt: now,
      status: 'In Progress',
      deviceSource: 'Smart Mandir Pro v3.5 (ESP32 + RCWL-0516)',
      gestureType: 'Radar Presence Detected',
      createdAt: now
    };

    const docRef = await addDoc(colRef, eventData);
    return { id: docRef.id, ...eventData };
  }

  /**
   * Marks an active hardware prayer session as completed with elapsed duration
   */
  static async logHardwarePrayerEnd(eventId: string, durationMinutes: number): Promise<void> {
    const docRef = doc(db, 'prayerEvents', eventId);
    await updateDoc(docRef, {
      status: 'Completed',
      durationMinutes: Math.max(1, durationMinutes)
    });
  }
}
