import React from 'react';
import { Settings, Bell, Sparkles, Radio } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePrayer } from '../../contexts/PrayerContext';

interface HeaderProps {
  onOpenSettings: () => void;
  onOpenNotifications?: () => void;
  onOpenProfile?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSettings,
  onOpenNotifications,
  onOpenProfile
}) => {
  const { profile } = useAuth();
  const { notifications, settings } = usePrayer();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 flex justify-between items-center px-5 py-3.5 backdrop-blur-xl bg-[#0b1326]/60 border-b border-white/10 max-w-md mx-auto w-full transition-all">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenProfile}
          className="relative w-9 h-9 rounded-full overflow-hidden border border-amber-400/30 ring-2 ring-amber-400/10 focus:outline-none transition-transform active:scale-95"
          title="View Profile"
        >
          <img
            src={profile?.photoURL || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDySjrzNiXylR-4fLtvmHvs0mtOrI-EyVXJM9g7R-NX2ghDmBch98-fzYmh9_aDiWfmBALb81MLqJHxpsUTISHH7oVox0E9oOmNkEPapfh3A3AWL2zfC4ju_Qu83uCKQU3c_DXEvMx1wS8PPdeWKD2lU19YuphzYnhawq-dAzmULfmNNPXWx1cDQ-jC_CCmCZBisOO43l4Lg_44WzdKUgYbq4ob-iKoK-8G_Ji4wzqJdrgQSZEb-nco'}
            alt="Profile Avatar"
            className="w-full h-full object-cover"
          />
        </button>
        <div>
          <h1 className="font-['EB_Garamond'] text-2xl font-medium tracking-tight text-amber-300 drop-shadow-[0_0_12px_rgba(242,202,80,0.3)]">
            Divine Presence
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {settings?.iotDeviceConnected && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-300 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <Radio className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[11px] tracking-wide uppercase font-semibold">IoT Active</span>
          </div>
        )}

        {onOpenNotifications && (
          <button
            onClick={onOpenNotifications}
            className="relative p-2 text-slate-300 hover:text-amber-300 transition-colors focus:outline-none"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-400 rounded-full ring-2 ring-[#0b1326] shadow-[0_0_8px_#f2ca50]" />
            )}
          </button>
        )}

        <button
          onClick={onOpenSettings}
          className="p-2 text-slate-300 hover:text-amber-300 transition-colors focus:outline-none"
          aria-label="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
