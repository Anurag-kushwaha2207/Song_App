import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [showTitle, setShowTitle] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setShowTitle(true), 400);
    const t2 = setTimeout(() => onFinish(), 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b1326] text-amber-300 overflow-hidden select-none">
      {/* Background radial rays */}
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-400/10 blur-[90px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-900/20 blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        {/* Animated Temple / Sacred Motif */}
        <div className="mb-6 animate-pulse">
          <div className="w-24 h-24 rounded-3xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shadow-[0_0_40px_rgba(242,202,80,0.3)]">
            <svg
              className="w-14 h-14 text-amber-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 2L3 9v12h18V9l-9-7zm0 4.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM6 19v-6h12v6H6z"
              />
            </svg>
          </div>
        </div>

        <h1
          className={`font-['EB_Garamond'] text-4xl sm:text-5xl tracking-[0.2em] uppercase text-amber-300 transition-all duration-1000 ${
            showTitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          Divine Presence
        </h1>
        <p
          className={`text-xs font-['Plus_Jakarta_Sans'] text-slate-400 tracking-widest uppercase mt-3 transition-all duration-1000 delay-300 ${
            showTitle ? 'opacity-80' : 'opacity-0'
          }`}
        >
          Sacred Prayer & Devotion
        </p>
      </div>
    </div>
  );
};
