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
    <nav className="fixed bottom-3 left-0 right-0 z-40 w-[calc(100%-40px)] max-w-[420px] mx-auto flex justify-around items-center h-14 bg-[#171f33]/40 backdrop-blur-2xl border border-white/10 rounded-full shadow-[0_0_20px_rgba(242,202,80,0.15)] transition-all">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={`flex flex-col items-center justify-center transition-all duration-200 px-3 py-1 ${
              isActive
                ? 'text-amber-300 font-bold scale-100'
                : 'text-slate-400 opacity-70 hover:opacity-100 hover:text-amber-200 scale-95'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'drop-shadow-[0_0_8px_#f2ca50]' : ''}`} />
            <span className="text-[11px] font-['Plus_Jakarta_Sans'] font-medium tracking-wide mt-0.5">
              {tab.label}
            </span>
            {isActive && (
              <span className="w-1 h-1 bg-amber-400 rounded-full mt-0.5 shadow-[0_0_8px_#f2ca50]" />
            )}
          </button>
        );
      })}
    </nav>
  );
};
