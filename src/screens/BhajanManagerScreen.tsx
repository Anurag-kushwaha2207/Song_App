import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Play, Pause, ExternalLink, Music, Sparkles, Clock, Sparkle } from 'lucide-react';
import { useBhajans } from '../contexts/BhajanContext';
import { WeekDay, Bhajan } from '../types';
import { GlassCard } from '../components/common/GlassCard';
import { BhajanFormModal } from '../components/bhajan/BhajanFormModal';
import { AudioPlayerModal } from '../components/common/AudioPlayerModal';

const DAYS_LIST: { day: WeekDay; short: string; dateNum: number }[] = [
  { day: 'Monday', short: 'MON', dateNum: 12 },
  { day: 'Tuesday', short: 'TUE', dateNum: 13 },
  { day: 'Wednesday', short: 'WED', dateNum: 14 },
  { day: 'Thursday', short: 'THU', dateNum: 15 },
  { day: 'Friday', short: 'FRI', dateNum: 16 },
  { day: 'Saturday', short: 'SAT', dateNum: 17 },
  { day: 'Sunday', short: 'SUN', dateNum: 18 }
];

export const BhajanManagerScreen: React.FC = () => {
  const {
    weeklyBhajans,
    selectedDayTab,
    setSelectedDayTab,
    saveBhajan,
    deleteBhajan,
    playBhajan,
    activePlayingBhajan,
    isPlaying
  } = useBhajans();

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingBhajan, setEditingBhajan] = useState<Bhajan | null>(null);
  const [selectedPlayerBhajan, setSelectedPlayerBhajan] = useState<Bhajan | null>(null);

  const currentBhajan = weeklyBhajans[selectedDayTab];

  const handleOpenAdd = () => {
    setEditingBhajan(null);
    setShowFormModal(true);
  };

  const handleOpenEdit = (b: Bhajan) => {
    setEditingBhajan(b);
    setShowFormModal(true);
  };

  const handleDelete = async (b: Bhajan) => {
    if (b.id) {
      await deleteBhajan(b.id, b.dayOfWeek);
    }
  };

  const filledSlotsCount = Object.values(weeklyBhajans).filter(Boolean).length;

  return (
    <div className="space-y-6 pt-2 pb-24 animate-fadeIn">
      {/* Header */}
      <section className="text-center sm:text-left space-y-1">
        <span className="text-xs font-semibold text-amber-300 uppercase tracking-widest">
          Sacred Rhythm
        </span>
        <h2 className="font-['EB_Garamond'] text-3xl sm:text-4xl text-slate-100 font-medium">
          Weekly Bhajan Manager
        </h2>
        <p className="text-xs text-slate-400 max-w-md">
          Curate your weekly spiritual rhythm. Assign devotional chants to each day to maintain a constant state of reflection.
        </p>
      </section>

      {/* Weekday Navigator */}
      <div className="flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
        {DAYS_LIST.map((item) => {
          const isSelected = selectedDayTab === item.day;
          const hasBhajan = Boolean(weeklyBhajans[item.day]);

          return (
            <button
              key={item.day}
              onClick={() => setSelectedDayTab(item.day)}
              className={`flex-shrink-0 w-20 h-20 rounded-2xl flex flex-col items-center justify-center transition-all ${
                isSelected
                  ? 'bg-[#171f33]/90 border-2 border-amber-400 shadow-[0_0_18px_rgba(242,202,80,0.3)] scale-105'
                  : 'bg-[#171f33]/40 border border-white/10 opacity-75 hover:opacity-100'
              }`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                {item.short}
              </span>
              <span className={`text-lg font-bold font-['Plus_Jakarta_Sans'] ${
                isSelected ? 'text-amber-300' : 'text-slate-200'
              }`}>
                {item.dateNum}
              </span>
              {hasBhajan && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1 shadow-[0_0_6px_#f2ca50]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Schedule Header */}
      <div className="flex justify-between items-center px-1">
        <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-semibold text-slate-100">
          {selectedDayTab} Devotion
        </h3>
        <button
          onClick={handleOpenAdd}
          className="text-xs text-amber-300 font-semibold flex items-center gap-1 hover:underline"
        >
          <Plus className="w-4 h-4" />
          <span>{currentBhajan ? 'Replace Slot' : 'Add Slot'}</span>
        </button>
      </div>

      {/* Active Day Card */}
      {currentBhajan ? (
        <GlassCard className="relative overflow-hidden group p-5 border-amber-400/20">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-400 shadow-[0_0_10px_#f2ca50]" />

          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 border border-white/10 shadow-lg relative group/img">
              <img
                src={currentBhajan.imageUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuBD2huCttnFAPTmMHfFd27UOxeWpplelPJzRfEqxNBakJkkS2mNiXDa98-qrxUxcgd3ZTdUazevHA-eFjXcOFLhekUdrnPcac-mf0gQo6N1lWychoT1kNImcBxSGZI8oqT5c8EqmVT2BhzGeHKynyzxrVxhs1wnRHk1E-YyTykgw0MmgDhwGZHbVO6o1tSmCTSisPuEjRumPMKQf5-enHZIQ26xT_EFE6zA8bHHwIFPXwwcLd3CW2l7'}
                alt={currentBhajan.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={() => playBhajan(currentBhajan)}
                  className="w-10 h-10 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg"
                >
                  {isPlaying && activePlayingBhajan?.id === currentBhajan.id ? (
                    <Pause className="w-5 h-5 fill-slate-950" />
                  ) : (
                    <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold text-amber-300 uppercase tracking-widest block">
                    {currentBhajan.dayOfWeek} Devotion
                  </span>
                  <h4
                    onClick={() => setSelectedPlayerBhajan(currentBhajan)}
                    className="font-['EB_Garamond'] text-2xl font-semibold text-slate-100 hover:text-amber-200 transition-colors cursor-pointer"
                  >
                    {currentBhajan.title}
                  </h4>
                  <p className="text-xs text-slate-400">{currentBhajan.singer}</p>
                </div>

                <div className="flex gap-1">
                  <button
                    onClick={() => handleOpenEdit(currentBhajan)}
                    className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
                    title="Edit Bhajan"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(currentBhajan)}
                    className="p-1.5 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                    title="Delete Bhajan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {currentBhajan.description && (
                <p className="text-xs text-slate-300 italic line-clamp-2">
                  "{currentBhajan.description}"
                </p>
              )}

              <div className="pt-2 flex items-center justify-between text-xs text-slate-400">
                <button
                  onClick={() => playBhajan(currentBhajan)}
                  className="flex items-center gap-1.5 text-amber-300 font-medium hover:underline"
                >
                  {isPlaying && activePlayingBhajan?.id === currentBhajan.id ? (
                    <>
                      <Pause className="w-4 h-4 fill-amber-300" />
                      <span>Pause Audio</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-amber-300" />
                      <span>Play Audio Stream</span>
                    </>
                  )}
                </button>

                {currentBhajan.youtubeUrl && (
                  <a
                    href={currentBhajan.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-slate-400 hover:text-amber-300"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </GlassCard>
      ) : (
        <GlassCard className="p-8 text-center space-y-3">
          <Music className="w-10 h-10 text-amber-300/40 mx-auto" />
          <h4 className="font-['EB_Garamond'] text-xl font-semibold text-slate-200">
            No Bhajan assigned for {selectedDayTab}
          </h4>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Save a devotional song for {selectedDayTab} so it automatically plays when this day arrives.
          </p>
          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 rounded-full bg-amber-400 text-slate-950 font-semibold text-xs shadow-lg hover:scale-105 transition-all"
          >
            + Assign Bhajan Slot Now
          </button>
        </GlassCard>
      )}

      {/* Spiritual Progress & Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <GlassCard className="p-5 space-y-4">
          <h4 className="font-['Plus_Jakarta_Sans'] text-base font-semibold text-slate-100">
            Spiritual Rhythms
          </h4>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-400/10 flex items-center justify-center text-amber-300">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Weekly Devotional Time</p>
                <p className="text-base font-bold text-slate-100">14.5 Hours</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-400/10 flex items-center justify-center text-purple-300">
                <Music className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Weekly Slots Filled</p>
                <p className="text-base font-bold text-slate-100">{filledSlotsCount} / 7 Days</p>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 bg-amber-400/5 border-amber-400/20 space-y-2">
          <Sparkle className="w-5 h-5 text-amber-300" />
          <h5 className="font-['Plus_Jakarta_Sans'] font-semibold text-amber-300 text-sm">
            Did you know?
          </h5>
          <p className="text-xs text-slate-300 leading-relaxed">
            Regular chanting between 4 AM and 6 AM (Brahma Muhurta) is traditionally said to deepen spiritual focus and clarity.
          </p>
        </GlassCard>
      </div>

      {/* Form Modal */}
      {showFormModal && (
        <BhajanFormModal
          initialDay={selectedDayTab}
          editingBhajan={editingBhajan}
          onClose={() => setShowFormModal(false)}
          onSave={saveBhajan}
        />
      )}

      {/* Player Modal */}
      {selectedPlayerBhajan && (
        <AudioPlayerModal
          bhajan={selectedPlayerBhajan}
          onClose={() => setSelectedPlayerBhajan(null)}
        />
      )}
    </div>
  );
};
