import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User as FirebaseUser,
  signInAnonymously
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../config';
import { UserProfile } from '../../types';

export class AuthService {
  static async getCurrentUserProfile(uid: string): Promise<UserProfile | null> {
    try {
      const userDocRef = doc(db, 'users', uid);
      const snap = await getDoc(userDocRef);
      if (snap.exists()) {
        return snap.data() as UserProfile;
      }
      return null;
    } catch (e) {
      console.error('Error fetching user profile:', e);
      return null;
    }
  }

  static async createOrUpdateProfile(uid: string, data: Partial<UserProfile>): Promise<UserProfile> {
    const userDocRef = doc(db, 'users', uid);
    const existing = await this.getCurrentUserProfile(uid);
    const now = new Date().toISOString();

    const profileData: UserProfile = {
      uid,
      email: data.email || existing?.email || 'user@divinepresence.io',
      displayName: data.displayName || existing?.displayName || 'Rahul',
      photoURL: data.photoURL || existing?.photoURL || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDySjrzNiXylR-4fLtvmHvs0mtOrI-EyVXJM9g7R-NX2ghDmBch98-fzYmh9_aDiWfmBALb81MLqJHxpsUTISHH7oVox0E9oOmNkEPapfh3A3AWL2zfC4ju_Qu83uCKQU3c_DXEvMx1wS8PPdeWKD2lU19YuphzYnhawq-dAzmULfmNNPXWx1cDQ-jC_CCmCZBisOO43l4Lg_44WzdKUgYbq4ob-iKoK-8G_Ji4wzqJdrgQSZEb-nco',
      language: data.language || existing?.language || 'en',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      stats: data.stats || existing?.stats || {
        daysMindful: 108,
        totalPrayers: 42,
        totalBhajans: 256
      }
    };

    await setDoc(userDocRef, profileData, { merge: true });
    return profileData;
  }

  static async loginWithGoogle(): Promise<FirebaseUser | null> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await this.createOrUpdateProfile(result.user.uid, {
          email: result.user.email || '',
          displayName: result.user.displayName || 'Devotee',
          photoURL: result.user.photoURL || undefined
        });
      }
      return result.user;
    } catch (e) {
      console.error('Google Auth Error:', e);
      throw e;
    }
  }

  static async loginAnonymously(): Promise<FirebaseUser> {
    const res = await signInAnonymously(auth);
    await this.createOrUpdateProfile(res.user.uid, {
      email: 'guest@divinepresence.io',
      displayName: 'Rahul',
    });
    return res.user;
  }

  static async logout(): Promise<void> {
    await signOut(auth);
  }

  static onAuthChange(callback: (user: FirebaseUser | null) => void) {
    return onAuthStateChanged(auth, callback);
  }
}
