import React, { useState } from 'react';
import { Play, Pause, Radio, Music, History, Sparkles, ExternalLink, Activity, ChevronRight, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useBhajans } from '../contexts/BhajanContext';
import { usePrayer } from '../contexts/PrayerContext';
import { GlassCard } from '../components/common/GlassCard';
import { GlowButton } from '../components/common/GlowButton';
import { AudioPlayerModal } from '../components/common/AudioPlayerModal';
import { SimulateIotModal } from '../components/prayer/SimulateIotModal';
import { PrayerStats } from '../components/prayer/PrayerStats';

interface HomeScreenProps {
  onNavigateToBhajans: () => void;
  onNavigateToHistory: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToBhajans,
  onNavigateToHistory
}) => {
  const { profile } = useAuth();
  const { todayBhajan, isPlaying, togglePlayPause, activePlayingBhajan } = useBhajans();
  const { recentEvent, prayerEvents, settings } = usePrayer();

  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [showSimulateModal, setShowSimulateModal] = useState(false);

  // Time-sensitive greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    const userName = profile?.displayName || 'Devotee';
    if (hour >= 5 && hour < 12) return `Good Morning, ${userName}`;
    if (hour >= 12 && hour < 17) return `Good Afternoon, ${userName}`;
    return `Good Evening, ${userName}`;
  };

  const isTodayPlaying = isPlaying && activePlayingBhajan?.id === todayBhajan?.id;

  return (
    <div className="space-y-6 pt-2 pb-24 animate-fadeIn">
      {/* Welcome Greeting Section */}
      <section className="text-center py-3">
        <h2 className="font-['EB_Garamond'] text-3xl sm:text-4xl font-medium text-slate-100 tracking-tight">
          {getGreeting()}
        </h2>
        <p className="font-['Plus_Jakarta_Sans'] text-sm text-slate-400 italic mt-1 opacity-85">
          Peace be with you.
        </p>
      </section>

      {/* Smart Sensor Connected Card */}
      <GlassCard className="relative overflow-hidden text-center py-7 px-6">
        <div className="absolute inset-0 bg-gradient-to-tr from-amber-400/10 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 space-y-3">
          <div className="w-16 h-16 rounded-full bg-amber-400/20 border border-amber-400/30 flex items-center justify-center mx-auto shadow-[0_0_25px_rgba(242,202,80,0.3)]">
            <Radio className="w-8 h-8 text-amber-300 animate-pulse" />
          </div>

          <div>
            <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-semibold text-amber-100">
              {settings?.iotDeviceConnected ? 'Smart IoT Sensor Connected' : 'IoT Altar Sensor Ready'}
            </h3>
            <p className="text-xs font-['Plus_Jakarta_Sans'] font-medium text-slate-400 uppercase tracking-widest mt-0.5">
              Environment Optimal for Prayer
            </p>
          </div>

          <div className="pt-2 flex justify-center">
            <button
              onClick={() => setShowSimulateModal(true)}
              className="px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold hover:bg-amber-400/25 transition-all flex items-center gap-1.5 shadow-[0_0_12px_rgba(242,202,80,0.2)]"
            >
              <Activity className="w-3.5 h-3.5 text-amber-300 animate-spin-slow" />
              <span>Simulate IoT Folded-Hands Event</span>
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Today's Bhajan Feature */}
      <section className="space-y-3">
        <div className="flex justify-between items-end px-1">
          <div>
            <span className="text-[11px] font-semibold text-amber-300 uppercase tracking-widest block">
              Today's Saved Devotion
            </span>
            <h4 className="font-['Plus_Jakarta_Sans'] text-base font-semibold text-slate-100">
              Daily Bhajan Selection
            </h4>
          </div>
          <button
            onClick={onNavigateToBhajans}
            className="text-xs text-amber-300 hover:underline flex items-center gap-0.5"
          >
            <span>Weekly Schedule</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {todayBhajan ? (
          <GlassCard className="group p-4 flex items-center gap-4 hover:border-amber-400/40">
            <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border border-white/10 shadow-lg">
              <img
                src={todayBhajan.imageUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCTY6VBjHfp-NI_2sY-_pMdVzVfUJ2V5HdlA6RMbsofhFAZ7E00xFQbt90Dz9ntWbozrxir89CHxeKlFaZCzvcoFOvGveMSi-C237mEYc3W3qyM97RI_KrD465EEIpVmeUpxc0ZoqHVY1l2eYfUavCPt0280vAWFiM3NOySS_ST_NkgbcliwUtcWrtVNZyFUXZg5nLOgUELz5OaURDG-9CfHDO6epTH58wlkKGvX3e0y9HYOb75uIHF'}
                alt={todayBhajan.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <button
                  onClick={togglePlayPause}
                  className="w-10 h-10 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg active:scale-90 transition-transform"
                >
                  {isTodayPlaying ? (
                    <Pause className="w-5 h-5 fill-slate-950" />
                  ) : (
                    <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="px-2 py-0.5 bg-amber-400/20 text-amber-300 text-[10px] font-bold rounded-md uppercase">
                  {todayBhajan.dayOfWeek}
                </span>
                {todayBhajan.youtubeUrl && (
                  <a
                    href={todayBhajan.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-amber-300 hover:underline flex items-center gap-0.5"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <h5
                onClick={() => setShowPlayerModal(true)}
                className="font-['Plus_Jakarta_Sans'] font-semibold text-slate-100 text-base truncate cursor-pointer hover:text-amber-300 transition-colors"
              >
                {todayBhajan.title}
              </h5>
              <p className="text-xs text-slate-400 truncate">{todayBhajan.singer}</p>

              <div className="mt-2.5 w-full bg-white/10 h-1 rounded-full overflow-hidden">
                <div className="bg-amber-400 h-full w-1/3 shadow-[0_0_8px_#f2ca50]" />
              </div>
            </div>
          </GlassCard>
        ) : (
          <GlassCard className="p-5 text-center space-y-2">
            <Music className="w-8 h-8 text-amber-300/50 mx-auto" />
            <p className="text-sm font-semibold text-slate-200">No Bhajan set for Today</p>
            <p className="text-xs text-slate-400">Curate a devotional song for today in your Bhajan Manager.</p>
            <GlowButton onClick={onNavigateToBhajans} variant="secondary" className="mt-2 min-h-[38px] text-xs">
              Assign Today's Bhajan
            </GlowButton>
          </GlassCard>
        )}
      </section>

      {/* Prayer Frequency & Duration Analytics Chart */}
      <PrayerStats />

      {/* Recent Activity Timeline */}
      <section className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h4 className="font-['Plus_Jakarta_Sans'] text-base font-semibold text-slate-100">
            Recent Prayer Detection
          </h4>
          <button
            onClick={onNavigateToHistory}
            className="text-xs text-amber-300 hover:underline flex items-center gap-0.5"
          >
            <span>Full History</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="relative pl-6 space-y-4">
          <div className="absolute left-2 top-2 bottom-2 w-[2px] bg-gradient-to-b from-amber-400 via-amber-400/20 to-transparent border-l border-dotted border-amber-400/40" />

          {prayerEvents.slice(0, 3).map((item, idx) => (
            <div key={item.id || idx} className="relative group">
              <div className={`absolute -left-[21px] top-1.5 w-3.5 h-3.5 rounded-full ${
                idx === 0
                  ? 'bg-amber-400 shadow-[0_0_12px_#f2ca50]'
                  : 'bg-slate-700 border border-amber-400/30'
              }`} />
              <GlassCard className="p-4 hover:border-amber-400/30">
                <div className="flex justify-between items-center">
                  <div>
                    <h5 className="font-['Plus_Jakarta_Sans'] font-medium text-sm text-slate-100">
                      {item.title}
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{new Date(item.detectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span>•</span>
                      <span className="text-emerald-400">{item.status}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-amber-300">{item.durationMinutes}m</span>
                    <span className="block text-[9px] text-slate-400 uppercase tracking-wider">Duration</span>
                  </div>
                </div>
              </GlassCard>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section className="grid grid-cols-2 gap-3 pt-2">
        <GlassCard
          onClick={onNavigateToBhajans}
          className="flex flex-col items-center justify-center p-5 text-center group"
        >
          <Music className="w-6 h-6 text-amber-300 mb-2 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Change Bhajan
          </span>
        </GlassCard>

        <GlassCard
          onClick={onNavigateToHistory}
          className="flex flex-col items-center justify-center p-5 text-center group"
        >
          <History className="w-6 h-6 text-amber-300 mb-2 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            View History
          </span>
        </GlassCard>
      </section>

      {/* Modals */}
      {showPlayerModal && (
        <AudioPlayerModal
          bhajan={todayBhajan}
          onClose={() => setShowPlayerModal(false)}
        />
      )}

      {showSimulateModal && (
        <SimulateIotModal
          onClose={() => setShowSimulateModal(false)}
        />
      )}
    </div>
  );
};
