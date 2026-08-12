import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { AuthService } from '../firebase/services/authService';
import { UserProfile } from '../types';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginAnonymously: () => Promise<void>;
  loginWithEmail: (email: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = AuthService.onAuthChange(async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        let p = await AuthService.getCurrentUserProfile(fbUser.uid);
        if (!p) {
          p = await AuthService.createOrUpdateProfile(fbUser.uid, {
            email: fbUser.email || 'devotee@divinepresence.io',
            displayName: fbUser.displayName || 'Rahul'
          });
        }
        setProfile(p);
      } else {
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
    } finally {
      setLoading(false);
    }
  };

  const loginAnonymously = async () => {
    setLoading(true);
    try {
      await AuthService.loginAnonymously();
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email: string, name?: string) => {
    setLoading(true);
    try {
      // Sign in anonymously under firebase auth while storing email & profile
      const res = await AuthService.loginAnonymously();
      const updatedProfile = await AuthService.createOrUpdateProfile(res.uid, {
        email,
        displayName: name || 'Rahul'
      });
      setProfile(updatedProfile);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await AuthService.logout();
    setUser(null);
    setProfile(null);
  };

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!user) return;
    const updated = await AuthService.createOrUpdateProfile(user.uid, data);
    setProfile(updated);
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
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
