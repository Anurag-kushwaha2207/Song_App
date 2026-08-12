import React, { createContext, useContext, useState, useEffect } from 'react';
import { Bhajan, WeekDay } from '../types';
import { BhajanService } from '../firebase/services/bhajanService';
import { useAuth } from './AuthContext';

interface BhajanContextType {
  weeklyBhajans: Record<WeekDay, Bhajan | null>;
  todayBhajan: Bhajan | null;
  loading: boolean;
  activePlayingBhajan: Bhajan | null;
  isPlaying: boolean;
  playbackProgress: number; // 0 to 100
  selectedDayTab: WeekDay;
  setSelectedDayTab: (day: WeekDay) => void;
  playBhajan: (bhajan: Bhajan) => void;
  togglePlayPause: () => void;
  stopAudio: () => void;
  saveBhajan: (data: Omit<Bhajan, 'userId'>) => Promise<void>;
  deleteBhajan: (docId: string, day: WeekDay) => Promise<void>;
  refreshBhajans: () => Promise<void>;
}

const BhajanContext = createContext<BhajanContextType | undefined>(undefined);

export const BhajanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [weeklyBhajans, setWeeklyBhajans] = useState<Record<WeekDay, Bhajan | null>>({
    Monday: null,
    Tuesday: null,
    Wednesday: null,
    Thursday: null,
    Friday: null,
    Saturday: null,
    Sunday: null
  });
  const [loading, setLoading] = useState(true);
  const [selectedDayTab, setSelectedDayTab] = useState<WeekDay>(BhajanService.getTodayWeekdayName());

  // Audio Player State
  const [activePlayingBhajan, setActivePlayingBhajan] = useState<Bhajan | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(35);
  const [audioRef] = useState<HTMLAudioElement>(() => new Audio());

  const todayWeekday = BhajanService.getTodayWeekdayName();
  const todayBhajan = weeklyBhajans[todayWeekday] || null;

  const refreshBhajans = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await BhajanService.getWeeklyBhajans(user.uid);
      setWeeklyBhajans(data);
    } catch (e) {
      console.error("Error loading weekly bhajans:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      refreshBhajans();
    }
  }, [user]);

  // Audio HTML5 setup
  useEffect(() => {
    const audio = audioRef;
    
    const handleTimeUpdate = () => {
      if (audio.duration) {
        setPlaybackProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setPlaybackProgress(0);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [audioRef]);

  const playBhajan = (bhajan: Bhajan) => {
    if (activePlayingBhajan?.id === bhajan.id && isPlaying) {
      audioRef.pause();
      setIsPlaying(false);
      return;
    }

    setActivePlayingBhajan(bhajan);
    if (bhajan.audioUrl) {
      audioRef.src = bhajan.audioUrl;
      audioRef.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.warn("Audio autoplay blocked or invalid URL:", err);
        setIsPlaying(true); // fall back to UI simulation
      });
    } else {
      setIsPlaying(true);
    }
  };

  const togglePlayPause = () => {
    if (!activePlayingBhajan && todayBhajan) {
      playBhajan(todayBhajan);
      return;
    }
    if (isPlaying) {
      audioRef.pause();
      setIsPlaying(false);
    } else {
      audioRef.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const stopAudio = () => {
    audioRef.pause();
    setIsPlaying(false);
    setActivePlayingBhajan(null);
  };

  const saveBhajan = async (data: Omit<Bhajan, 'userId'>) => {
    if (!user) return;
    const saved = await BhajanService.saveBhajan(user.uid, data);
    setWeeklyBhajans(prev => ({
      ...prev,
      [saved.dayOfWeek]: saved
    }));
  };

  const deleteBhajan = async (docId: string, day: WeekDay) => {
    await BhajanService.deleteBhajan(docId);
    setWeeklyBhajans(prev => ({
      ...prev,
      [day]: null
    }));
  };

  return (
    <BhajanContext.Provider value={{
      weeklyBhajans,
      todayBhajan,
      loading,
      activePlayingBhajan,
      isPlaying,
      playbackProgress,
      selectedDayTab,
      setSelectedDayTab,
      playBhajan,
      togglePlayPause,
      stopAudio,
      saveBhajan,
      deleteBhajan,
      refreshBhajans
    }}>
      {children}
    </BhajanContext.Provider>
  );
};

export const useBhajans = () => {
  const context = useContext(BhajanContext);
  if (!context) throw new Error('useBhajans must be used within a BhajanProvider');
  return context;
};
