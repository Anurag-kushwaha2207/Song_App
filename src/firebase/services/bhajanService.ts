import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../config';
import { Bhajan, WeekDay } from '../../types';

export const DEFAULT_WEEKLY_BHAJANS: Omit<Bhajan, 'userId'>[] = [
  {
    dayOfWeek: 'Monday',
    title: 'Achyutam Keshavam Krishna Damodaram',
    singer: 'Vikram Hazra & Anup Jalota',
    youtubeUrl: 'https://www.youtube.com/watch?v=a3_24C3f5G8',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3',
    imageUrl: 'https://img.youtube.com/vi/a3_24C3f5G8/hqdefault.jpg',
    description: 'Sacred morning chants celebrating divine grace and cosmic balance.',
    createdTime: new Date().toISOString(),
    updatedTime: new Date().toISOString()
  },
  {
    dayOfWeek: 'Tuesday',
    title: 'Shree Hanuman Chalisa',
    singer: 'Gulshan Kumar & Hariharan',
    youtubeUrl: 'https://www.youtube.com/watch?v=AETFvQonfV8',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8715df1.mp3',
    imageUrl: 'https://img.youtube.com/vi/AETFvQonfV8/hqdefault.jpg',
    description: 'Powerful devotional stotram for courage, inner protection, and strength.',
    createdTime: new Date().toISOString(),
    updatedTime: new Date().toISOString()
  },
  {
    dayOfWeek: 'Wednesday',
    title: 'Gayatri Mantra 108 Chants',
    singer: 'Anuradha Paudwal',
    youtubeUrl: 'https://www.youtube.com/watch?v=4L_f6v3n2gA',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3',
    imageUrl: 'https://img.youtube.com/vi/4L_f6v3n2gA/hqdefault.jpg',
    description: 'Universal light prayer invoking clarity of intellect and inner peace.',
    createdTime: new Date().toISOString(),
    updatedTime: new Date().toISOString()
  },
  {
    dayOfWeek: 'Thursday',
    title: 'Shree Krishna Govind Hare Murari',
    singer: 'Jagjit Singh',
    youtubeUrl: 'https://www.youtube.com/watch?v=d_x5kP7X0eI',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_db65912a7a.mp3',
    imageUrl: 'https://img.youtube.com/vi/d_x5kP7X0eI/hqdefault.jpg',
    description: 'Gentle, deeply soothing evening melody for Krishna devotion.',
    createdTime: new Date().toISOString(),
    updatedTime: new Date().toISOString()
  },
  {
    dayOfWeek: 'Friday',
    title: 'Mahamrityunjaya Mantra 108 Times',
    singer: 'Shankar Mahadevan',
    youtubeUrl: 'https://www.youtube.com/watch?v=wM38T0Z1G1g',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2021/09/06/audio_3218548981.mp3',
    imageUrl: 'https://img.youtube.com/vi/wM38T0Z1G1g/hqdefault.jpg',
    description: 'Vedic healing chant cultivating rejuvenation, longevity, and liberation.',
    createdTime: new Date().toISOString(),
    updatedTime: new Date().toISOString()
  },
  {
    dayOfWeek: 'Saturday',
    title: 'Shree Hanuman Ashtak & Bajrang Baan',
    singer: 'Hariharan',
    youtubeUrl: 'https://www.youtube.com/watch?v=63v6E58Y18U',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8715df1.mp3',
    imageUrl: 'https://img.youtube.com/vi/63v6E58Y18U/hqdefault.jpg',
    description: 'Devotional Saturday protection prayers for peace and freedom from worry.',
    createdTime: new Date().toISOString(),
    updatedTime: new Date().toISOString()
  },
  {
    dayOfWeek: 'Sunday',
    title: 'Surya Mantra & Aarti Kunj Bihari Ki',
    singer: 'Anup Jalota',
    youtubeUrl: 'https://www.youtube.com/watch?v=48v1k3N9c1k',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3',
    imageUrl: 'https://img.youtube.com/vi/48v1k3N9c1k/hqdefault.jpg',
    description: 'Radiant morning hymn honoring life, gratitude, and warm sunlight.',
    createdTime: new Date().toISOString(),
    updatedTime: new Date().toISOString()
  }
];

export class BhajanService {
  static async getWeeklyBhajans(userId: string): Promise<Record<WeekDay, Bhajan | null>> {
    const colRef = collection(db, 'weeklyBhajans');
    const q = query(colRef, where('userId', '==', userId));
    const snap = await getDocs(q);

    const bhajanMap: Record<WeekDay, Bhajan | null> = {
      Monday: null,
      Tuesday: null,
      Wednesday: null,
      Thursday: null,
      Friday: null,
      Saturday: null,
      Sunday: null
    };

    snap.forEach(docSnap => {
      const b = { id: docSnap.id, ...docSnap.data() } as Bhajan;
      if (b.dayOfWeek) {
        bhajanMap[b.dayOfWeek] = b;
      }
    });

    // If no bhajans found for user, seed default bhajans
    const hasAny = Object.values(bhajanMap).some(item => item !== null);
    if (!hasAny) {
      for (const item of DEFAULT_WEEKLY_BHAJANS) {
        const docId = `${userId}_${item.dayOfWeek}`;
        const newBhajan: Bhajan = {
          ...item,
          id: docId,
          userId
        };
        await setDoc(doc(db, 'weeklyBhajans', docId), newBhajan);
        bhajanMap[item.dayOfWeek] = newBhajan;
      }
    }

    return bhajanMap;
  }

  static async saveBhajan(userId: string, bhajanData: Omit<Bhajan, 'userId'>): Promise<Bhajan> {
    const docId = bhajanData.id || `${userId}_${bhajanData.dayOfWeek}`;
    const now = new Date().toISOString();

    const payload: Bhajan = {
      ...bhajanData,
      id: docId,
      userId,
      createdTime: bhajanData.createdTime || now,
      updatedTime: now
    };

    await setDoc(doc(db, 'weeklyBhajans', docId), payload, { merge: true });
    return payload;
  }

  static async deleteBhajan(docId: string): Promise<void> {
    await deleteDoc(doc(db, 'weeklyBhajans', docId));
  }

  static getTodayWeekdayName(): WeekDay {
    const days: WeekDay[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayIndex = new Date().getDay();
    return days[todayIndex];
  }
}
