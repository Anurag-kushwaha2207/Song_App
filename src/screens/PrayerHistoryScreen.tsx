import React, { useState } from 'react';
import { Search, Calendar, Clock, CheckCircle2, Radio, Filter, Activity } from 'lucide-react';
import { usePrayer } from '../contexts/PrayerContext';
import { GlassCard } from '../components/common/GlassCard';
import { SimulateIotModal } from '../components/prayer/SimulateIotModal';
import { PrayerStats } from '../components/prayer/PrayerStats';

type TimeframeFilter = 'daily' | 'weekly' | 'monthly';

export const PrayerHistoryScreen: React.FC = () => {
  const { prayerEvents } = usePrayer();

  const [searchQuery, setSearchQuery] = useState('');
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('daily');
  const [showSimulateModal, setShowSimulateModal] = useState(false);

  // Filter events by real timeframe + search query
  const filteredEvents = prayerEvents.filter((item) => {
    const evDate = new Date(item.detectedAt);
    const now = new Date();
    if (!Number.isNaN(evDate.getTime())) {
      const diffMs = now.getTime() - evDate.getTime();
      const diffDays = diffMs / (1000 * 3600 * 24);
      if (timeframe === 'daily') {
        const sameDay =
          evDate.getFullYear() === now.getFullYear() &&
          evDate.getMonth() === now.getMonth() &&
          evDate.getDate() === now.getDate();
        if (!sameDay) return false;
      } else if (timeframe === 'weekly' && diffDays > 7) {
        return false;
      } else if (timeframe === 'monthly' && diffDays > 30) {
        return false;
      }
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.detectedAt.toLowerCase().includes(q) ||
      item.status.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pt-2 pb-24 animate-fadeIn">
      {/* Header & Search */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-semibold text-amber-300 uppercase tracking-widest block">
            Devotional Tracking
          </span>
          <h2 className="font-['EB_Garamond'] text-3xl sm:text-4xl text-slate-100 font-medium">
            Prayer Journey
          </h2>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by date, prayer name, or status..."
            className="w-full h-12 pl-11 pr-4 bg-[#171f33]/40 backdrop-blur-md border border-white/10 rounded-full text-xs font-['Plus_Jakarta_Sans'] text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition-all"
          />
          <Search className="w-4 h-4 absolute left-4 top-4 text-slate-400" />
        </div>
      </section>

      {/* Weekly & Daily Interactive Recharts Devotional Analytics */}
      <PrayerStats />

      {/* Timeframe Filter Tabs */}
      <div className="flex bg-[#131b2e] rounded-full p-1 border border-white/10">
        {(['daily', 'weekly', 'monthly'] as TimeframeFilter[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setTimeframe(tab)}
            className={`flex-1 py-2 rounded-full text-xs font-semibold capitalize transition-all ${
              timeframe === tab
                ? 'bg-amber-400 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Timeline Section */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-['Plus_Jakarta_Sans'] font-semibold text-base text-slate-100">
            History Timeline
          </h3>
          <button
            onClick={() => setShowSimulateModal(true)}
            className="text-xs text-amber-300 hover:underline flex items-center gap-1"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Test IoT Gesture</span>
          </button>
        </div>

        <div className="relative pl-6 space-y-4">
          <div className="absolute left-2 top-2 bottom-2 w-[2px] bg-gradient-to-b from-amber-400 via-amber-400/30 to-transparent border-l border-dotted border-amber-400/40" />

          {filteredEvents.length > 0 ? (
            filteredEvents.map((item, idx) => (
              <div key={item.id || idx} className="relative group">
                {/* Glowing Orb */}
                <div className={`absolute -left-[21px] top-2 w-3.5 h-3.5 rounded-full ${
                  idx === 0
                    ? 'bg-amber-400 shadow-[0_0_12px_#f2ca50] group-hover:scale-125'
                    : 'bg-amber-400/40'
                } transition-all`} />

                <GlassCard className="p-4 hover:border-amber-400/40 transition-all">
                  <div className="flex justify-between items-start mb-1.5">
                    <span className="text-[10px] font-bold text-amber-300 uppercase tracking-widest flex items-center gap-1">
                      <Radio className="w-3 h-3" />
                      Prayer Detected
                    </span>
                    <div className="flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase">{item.status}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-baseline mb-2">
                    <h4 className="font-['Plus_Jakarta_Sans'] font-semibold text-sm text-slate-100">
                      {item.title}
                    </h4>
                    <span className="text-xs font-bold text-amber-300">{item.durationMinutes} mins</span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400 border-t border-white/5 pt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {new Date(item.detectedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {new Date(item.detectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </GlassCard>
              </div>
            ))
          ) : (
            <GlassCard className="p-6 text-center text-xs text-slate-400">
              No prayer events found for "{searchQuery}".
            </GlassCard>
          )}
        </div>
      </section>

      {/* IoT Simulation Modal */}
      {showSimulateModal && (
        <SimulateIotModal onClose={() => setShowSimulateModal(false)} />
      )}
    </div>
  );
};
