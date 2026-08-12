import React from 'react';

export const SkeletonCard: React.FC = () => {
  return (
    <div className="w-full bg-[#171f33]/40 border border-white/5 rounded-2xl p-5 animate-pulse space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-white/10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="w-3/4 h-4 bg-white/10 rounded" />
          <div className="w-1/2 h-3 bg-white/5 rounded" />
        </div>
      </div>
      <div className="w-full h-2 bg-white/10 rounded-full" />
    </div>
  );
};

export const SkeletonTimeline: React.FC = () => {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex gap-4 items-start">
          <div className="w-4 h-4 rounded-full bg-amber-400/20" />
          <div className="flex-1 bg-[#171f33]/40 border border-white/5 rounded-xl p-4 space-y-2">
            <div className="w-1/3 h-3 bg-white/10 rounded" />
            <div className="w-2/3 h-4 bg-white/10 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
};
