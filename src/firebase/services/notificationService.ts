import { collection, query, where, getDocs, addDoc, doc, updateDoc, orderBy } from 'firebase/firestore';
import { db } from '../config';
import { AppNotification } from '../../types';

export class NotificationService {
  static async getUserNotifications(userId: string): Promise<AppNotification[]> {
    try {
      const colRef = collection(db, 'notifications');
      const q = query(colRef, where('userId', '==', userId), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);

      const items: AppNotification[] = [];
      snap.forEach(docSnap => {
        items.push({ id: docSnap.id, ...docSnap.data() } as AppNotification);
      });

      if (items.length === 0) {
        // Initial welcome notification
        const initNotif: Omit<AppNotification, 'id'> = {
          userId,
          title: "Welcome to Divine Presence",
          body: "Smart IoT prayer sensor is connected and ready to register your devotion.",
          type: "system",
          isRead: false,
          createdAt: new Date().toISOString()
        };
        const docRef = await addDoc(colRef, initNotif);
        return [{ id: docRef.id, ...initNotif }];
      }

      return items;
    } catch (e) {
      console.error("Error fetching notifications:", e);
      return [];
    }
  }

  static async addNotification(userId: string, title: string, body: string, type: 'prayer_detected' | 'bhajan_reminder' | 'system' = 'prayer_detected'): Promise<AppNotification> {
    const colRef = collection(db, 'notifications');
    const payload: Omit<AppNotification, 'id'> = {
      userId,
      title,
      body,
      type,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    const docRef = await addDoc(colRef, payload);
    return { id: docRef.id, ...payload };
  }

  static async markAsRead(notificationId: string): Promise<void> {
    const docRef = doc(db, 'notifications', notificationId);
    await updateDoc(docRef, { isRead: true });
  }
}
