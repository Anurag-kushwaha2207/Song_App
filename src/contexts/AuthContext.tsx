import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { AuthService } from '../firebase/services/authService';
import { UserProfile } from '../types';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isLocalGuest: boolean;
  loginWithGoogle: () => Promise<void>;
  loginAnonymously: () => Promise<void>;
  loginWithEmail: (email: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
}

const LOCAL_GUEST_KEY = 'DIVINE_PRESENCE_LOCAL_GUEST';

function buildLocalProfile(email: string, displayName: string): UserProfile {
  const now = new Date().toISOString();
  return {
    uid: 'local-guest-001',
    email,
    displayName,
    photoURL: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDySjrzNiXylR-4fLtvmHvs0mtOrI-EyVXJM9g7R-NX2ghDmBch98-fzYmh9_aDiWfmBALb81MLqJHxpsUTISHH7oVox0E9oOmNkEPapfh3A3AWL2zfC4ju_Qu83uCKQU3c_DXEvMx1wS8PPdeWKD2lU19YuphzYnhawq-dAzmULfmNNPXWx1cDQ-jC_CCmCZBisOO43l4Lg_44WzdKUgYbq4ob-iKoK-8G_Ji4wzqJdrgQSZEb-nco',
    language: 'en',
    createdAt: now,
    updatedAt: now,
    stats: {
      daysMindful: 108,
      totalPrayers: 42,
      totalBhajans: 7
    }
  };
}

function buildLocalUser(profile: UserProfile): FirebaseUser {
  return {
    uid: profile.uid,
    email: profile.email,
    displayName: profile.displayName,
    photoURL: profile.photoURL || null,
    isAnonymous: true,
  } as FirebaseUser;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLocalGuest, setIsLocalGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  const activateLocalGuest = (email = 'guest@divinepresence.io', displayName = 'Devotee') => {
    let saved: UserProfile | null = null;
    try {
      const raw = localStorage.getItem(LOCAL_GUEST_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    const nextProfile: UserProfile = saved
      ? { ...saved, email: email !== 'guest@divinepresence.io' ? email : saved.email, displayName: displayName !== 'Devotee' ? displayName : saved.displayName }
      : buildLocalProfile(email, displayName);
    try {
      localStorage.setItem(LOCAL_GUEST_KEY, JSON.stringify(nextProfile));
    } catch {
      // ignore storage errors
    }
    setIsLocalGuest(true);
    setProfile(nextProfile);
    setUser(buildLocalUser(nextProfile));
    return nextProfile;
  };

  useEffect(() => {
    const unsubscribe = AuthService.onAuthChange(async (fbUser) => {
      if (fbUser) {
        setIsLocalGuest(false);
        setUser(fbUser);
        let p = await AuthService.getCurrentUserProfile(fbUser.uid);
        if (!p) {
          p = await AuthService.createOrUpdateProfile(fbUser.uid, {
            email: fbUser.email || 'devotee@divinepresence.io',
            displayName: fbUser.displayName || 'Rahul'
          });
        }
        setProfile(p);
      } else {
        // Restore local guest session if previously activated (when Firebase Anonymous Auth is disabled)
        try {
          const raw = localStorage.getItem(LOCAL_GUEST_KEY);
          if (raw) {
            const savedProfile = JSON.parse(raw) as UserProfile;
            setIsLocalGuest(true);
            setProfile(savedProfile);
            setUser(buildLocalUser(savedProfile));
            setLoading(false);
            return;
          }
        } catch {
          // ignore storage errors
        }
        setIsLocalGuest(false);
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      await AuthService.loginWithGoogle();
      setIsLocalGuest(false);
      localStorage.removeItem(LOCAL_GUEST_KEY);
    } finally {
      setLoading(false);
    }
  };

  const loginAnonymously = async () => {
    setLoading(true);
    try {
      await AuthService.loginAnonymously();
      setIsLocalGuest(false);
      localStorage.removeItem(LOCAL_GUEST_KEY);
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/admin-restricted-operation' ||
        code === 'auth/operation-not-allowed' ||
        code === 'auth/configuration-not-found' ||
        code === 'auth/network-request-failed'
      ) {
        console.warn('[Auth] Firebase anonymous login disabled; using local guest mode:', code);
        activateLocalGuest('guest@divinepresence.io', 'Devotee');
        return;
      }
      // Safe fallback for guest mode so user can always reach Smart Mandir controls
      console.warn('[Auth] Falling back to local guest mode:', err);
      activateLocalGuest('guest@divinepresence.io', 'Devotee');
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email: string, name?: string) => {
    setLoading(true);
    try {
      const res = await AuthService.loginAnonymously();
      setIsLocalGuest(false);
      localStorage.removeItem(LOCAL_GUEST_KEY);
      const updatedProfile = await AuthService.createOrUpdateProfile(res.uid, {
        email,
        displayName: name || 'Rahul'
      });
      setProfile(updatedProfile);
    } catch (err: any) {
      console.warn('[Auth] Firebase anonymous login unavailable; using local profile:', err?.code || err);
      activateLocalGuest(email, name || 'Rahul');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    if (isLocalGuest) {
      localStorage.removeItem(LOCAL_GUEST_KEY);
      setIsLocalGuest(false);
      setUser(null);
      setProfile(null);
      return;
    }
    await AuthService.logout();
    setUser(null);
    setProfile(null);
  };

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!user) return;
    if (isLocalGuest) {
      setProfile((prev) => {
        const next: UserProfile = {
          ...(prev || buildLocalProfile(user.email || 'guest@divinepresence.io', user.displayName || 'Devotee')),
          ...data,
          updatedAt: new Date().toISOString()
        };
        try {
          localStorage.setItem(LOCAL_GUEST_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
      return;
    }
    const updated = await AuthService.createOrUpdateProfile(user.uid, data);
    setProfile(updated);
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      isLocalGuest,
      loginWithGoogle,
      loginAnonymously,
      loginWithEmail,
      logout,
      updateProfileData
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
