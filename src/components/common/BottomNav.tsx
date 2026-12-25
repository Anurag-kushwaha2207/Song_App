import React from 'react';
import { Home, Music, History, User } from 'lucide-react';

export type ScreenTab = 'home' | 'bhajans' | 'history' | 'profile';

interface BottomNavProps {
  currentTab: ScreenTab;
  onSelectTab: (tab: ScreenTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onSelectTab }) => {
  const tabs = [
    { id: 'home' as ScreenTab, label: 'Home', icon: Home },
    { id: 'bhajans' as ScreenTab, label: 'Bhajans', icon: Music },
    { id: 'history' as ScreenTab, label: 'History', icon: History },
    { id: 'profile' as ScreenTab, label: 'Profile', icon: User },
  ];

  return (
    <nav
      className="fixed left-0 right-0 z-50 w-[calc(100%-32px)] max-w-[420px] mx-auto flex justify-around items-center h-15 bg-[#0f172a]/92 backdrop-blur-md border border-amber-400/20 rounded-full shadow-[0_8px_28px_rgba(0,0,0,0.55),0_0_18px_rgba(242,202,80,0.16)] transform-gpu"
      style={{
        bottom: 'max(0.75rem, env(safe-area-inset-bottom))',
        willChange: 'transform',
      }}
      aria-label="Primary navigation"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={`flex flex-col items-center justify-center transition-colors duration-150 px-3 py-1 ${
              isActive
                ? 'text-amber-300 font-bold'
                : 'text-slate-300/80 hover:text-amber-200'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'drop-shadow-[0_0_8px_#f2ca50]' : ''}`} />
            <span className="text-[11px] font-['Plus_Jakarta_Sans'] font-medium tracking-wide mt-0.5 leading-none">
              {tab.label}
            </span>
            <span
              className={`w-1 h-1 rounded-full mt-1 transition-opacity ${
                isActive ? 'bg-amber-400 shadow-[0_0_8px_#f2ca50] opacity-100' : 'opacity-0'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
};
