import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Bhajan, WeekDay } from '../types';
import { BhajanService, DEFAULT_WEEKLY_BHAJANS } from '../firebase/services/bhajanService';
import { extractYouTubeId } from '../utils/youtube';
import { useAuth } from './AuthContext';

const LOCAL_BHAJANS_KEY = 'DIVINE_PRESENCE_LOCAL_BHAJANS';

function getCurrentHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getTodayDateKey(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function buildDefaultLocalBhajans(userId: string): Record<WeekDay, Bhajan | null> {
  const map: Record<WeekDay, Bhajan | null> = {
    Monday: null,
    Tuesday: null,
    Wednesday: null,
    Thursday: null,
    Friday: null,
    Saturday: null,
    Sunday: null
  };
  DEFAULT_WEEKLY_BHAJANS.forEach((b, i) => {
    map[b.dayOfWeek] = { ...b, id: `local-bhajan-${i}`, userId };
  });
  return map;
}

interface BhajanContextType {
  weeklyBhajans: Record<WeekDay, Bhajan | null>;
  todayWeekday: WeekDay;
  todayBhajan: Bhajan | null;
  loading: boolean;
  activePlayingBhajan: Bhajan | null;
  activePlayerModalBhajan: Bhajan | null;
  scheduledNotice: string | null;
  isPlaying: boolean;
  playbackProgress: number; // 0 to 100
  selectedDayTab: WeekDay;
  setSelectedDayTab: (day: WeekDay) => void;
  playBhajan: (bhajan: Bhajan) => void;
  openPlayerModal: (bhajan: Bhajan) => void;
  closePlayerModal: () => void;
  clearScheduledNotice: () => void;
  togglePlayPause: () => void;
  stopAudio: () => void;
  saveBhajan: (data: Omit<Bhajan, 'userId'>) => Promise<void>;
  deleteBhajan: (docId: string, day: WeekDay) => Promise<void>;
  refreshBhajans: () => Promise<void>;
}

const BhajanContext = createContext<BhajanContextType | undefined>(undefined);

export const BhajanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLocalGuest } = useAuth();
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
  const [todayWeekday, setTodayWeekday] = useState<WeekDay>(() => BhajanService.getTodayWeekdayName());
  const [selectedDayTab, setSelectedDayTab] = useState<WeekDay>(() => BhajanService.getTodayWeekdayName());

  // Audio & YouTube Player State
  const [activePlayingBhajan, setActivePlayingBhajan] = useState<Bhajan | null>(null);
  const [activePlayerModalBhajan, setActivePlayerModalBhajan] = useState<Bhajan | null>(null);
  const [scheduledNotice, setScheduledNotice] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [audioRef] = useState<HTMLAudioElement>(() => new Audio());
  const lastAutoTriggeredKeyRef = useRef<string>('');

  const todayBhajan = weeklyBhajans[todayWeekday] || null;

  const refreshBhajans = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (isLocalGuest) {
        try {
          const saved = localStorage.getItem(LOCAL_BHAJANS_KEY);
          setWeeklyBhajans(saved ? JSON.parse(saved) : buildDefaultLocalBhajans(user.uid));
        } catch {
          setWeeklyBhajans(buildDefaultLocalBhajans(user.uid));
        }
        return;
      }
      const data = await BhajanService.getWeeklyBhajans(user.uid);
      setWeeklyBhajans(data);
    } catch (e) {
      console.error("Error loading weekly bhajans:", e);
    } finally {
      setLoading(false);
    }
  }, [user, isLocalGuest]);

  useEffect(() => {
    if (user) {
      refreshBhajans();
    }
  }, [user, refreshBhajans]);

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

  const openPlayerModal = useCallback((bhajan: Bhajan) => {
    setActivePlayingBhajan(bhajan);
    setActivePlayerModalBhajan(bhajan);
    if (extractYouTubeId(bhajan.youtubeUrl)) {
      audioRef.pause();
      setIsPlaying(true);
    }
  }, [audioRef]);

  const closePlayerModal = useCallback(() => {
    setActivePlayerModalBhajan(null);
  }, []);

  const clearScheduledNotice = useCallback(() => {
    setScheduledNotice(null);
  }, []);

  const playBhajan = useCallback((bhajan: Bhajan) => {
    const ytId = extractYouTubeId(bhajan.youtubeUrl);

    // If the user attached a YouTube link, ALWAYS play from that YouTube link instead of a fallback MP3!
    if (ytId) {
      audioRef.pause();
      setActivePlayingBhajan(bhajan);
      setActivePlayerModalBhajan(bhajan);
      setIsPlaying(true);
      return;
    }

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
        setIsPlaying(false);
      });
    } else {
      setIsPlaying(false);
    }
  }, [activePlayingBhajan, isPlaying, audioRef]);

  // Day & exact-time scheduler: auto-plays the bhajan saved for TODAY + scheduled HH:MM
  useEffect(() => {
    const tick = () => {
      const realWeekday = BhajanService.getTodayWeekdayName();
      setTodayWeekday((prev) => (prev !== realWeekday ? realWeekday : prev));

      const bhajanForToday = weeklyBhajans[realWeekday];
      if (!bhajanForToday) return;
      if (bhajanForToday.autoPlayEnabled === false) return;
      if (!bhajanForToday.scheduledTime) return;

      const currentHHMM = getCurrentHHMM();
      if (bhajanForToday.scheduledTime === currentHHMM) {
        const triggerKey = `${getTodayDateKey()}_${realWeekday}_${currentHHMM}_${bhajanForToday.id || bhajanForToday.title}`;
        if (lastAutoTriggeredKeyRef.current !== triggerKey) {
          lastAutoTriggeredKeyRef.current = triggerKey;
          setScheduledNotice(
            `Scheduled ${realWeekday} (${currentHHMM}) bhajan started: ${bhajanForToday.title}`
          );
          playBhajan(bhajanForToday);
        }
      }
    };

    tick();
    const timer = window.setInterval(tick, 15000);
    return () => window.clearInterval(timer);
  }, [weeklyBhajans, playBhajan]);

  const togglePlayPause = () => {
    const target = activePlayingBhajan || todayBhajan;
    if (!target) return;

    // Prefer YouTube player whenever a YouTube URL is set
    if (extractYouTubeId(target.youtubeUrl)) {
      openPlayerModal(target);
      return;
    }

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
    setActivePlayerModalBhajan(null);
  };

  const saveBhajan = async (data: Omit<Bhajan, 'userId'>) => {
    if (!user) return;
    if (isLocalGuest) {
      const saved: Bhajan = {
        ...data,
        id: data.id || `local-bhajan-${Date.now()}`,
        userId: user.uid,
        updatedTime: new Date().toISOString()
      };
      setWeeklyBhajans(prev => {
        const next = { ...prev, [saved.dayOfWeek]: saved };
        try {
          localStorage.setItem(LOCAL_BHAJANS_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
      return;
    }
    const saved = await BhajanService.saveBhajan(user.uid, data);
    setWeeklyBhajans(prev => ({
      ...prev,
      [saved.dayOfWeek]: saved
    }));
  };

  const deleteBhajan = async (docId: string, day: WeekDay) => {
    if (isLocalGuest) {
      setWeeklyBhajans(prev => {
        const next = { ...prev, [day]: null };
        try {
          localStorage.setItem(LOCAL_BHAJANS_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
      return;
    }
    await BhajanService.deleteBhajan(docId);
    setWeeklyBhajans(prev => ({
      ...prev,
      [day]: null
    }));
  };

  return (
    <BhajanContext.Provider value={{
      weeklyBhajans,
      todayWeekday,
      todayBhajan,
      loading,
      activePlayingBhajan,
      activePlayerModalBhajan,
      scheduledNotice,
      isPlaying,
      playbackProgress,
      selectedDayTab,
      setSelectedDayTab,
      playBhajan,
      openPlayerModal,
      closePlayerModal,
      clearScheduledNotice,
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
