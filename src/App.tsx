import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { BhajanProvider, useBhajans } from './contexts/BhajanContext';
import { PrayerProvider, usePrayer } from './contexts/PrayerContext';
import { MandirProvider } from './contexts/MandirContext';
import { ShaderBackground } from './components/common/ShaderBackground';
import { Header } from './components/common/Header';
import { BottomNav, ScreenTab } from './components/common/BottomNav';
import { AudioPlayerModal } from './components/common/AudioPlayerModal';
import { SplashScreen } from './screens/SplashScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { AuthScreen } from './screens/AuthScreen';
import { HomeScreen } from './screens/HomeScreen';
import { BhajanManagerScreen } from './screens/BhajanManagerScreen';
import { PrayerHistoryScreen } from './screens/PrayerHistoryScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { Bell, X, Check, Sparkles } from 'lucide-react';

function AppContent() {
  const { user, loading: authLoading, loginAnonymously } = useAuth();
  const { notifications, markNotificationRead } = usePrayer();
  const { activePlayerModalBhajan, closePlayerModal, scheduledNotice, clearScheduledNotice } = useBhajans();

  const [screen, setScreen] = useState<'splash' | 'welcome' | 'auth' | 'app' | 'settings'>('splash');
  const [activeTab, setActiveTab] = useState<ScreenTab>('home');
  const [showNotificationsDrawer, setShowNotificationsDrawer] = useState(false);

  // Handle Splash finish
  const handleSplashFinish = () => {
    if (user) {
      setScreen('app');
    } else {
      setScreen('welcome');
    }
  };

  // Skip welcome/splash immediately when returning user is already logged in
  React.useEffect(() => {
    if (user && (screen === 'welcome' || screen === 'splash')) {
      setScreen('app');
    }
  }, [user, screen]);

  // Guest login
  const handleGuestAccess = async () => {
    await loginAnonymously();
    setScreen('app');
  };

  if (screen === 'splash') {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  if (!user && screen === 'welcome') {
    return (
      <WelcomeScreen
        onGetStarted={() => setScreen('auth')}
        onContinueEmail={() => setScreen('auth')}
        onGuestAccess={handleGuestAccess}
      />
    );
  }

  if (!user && screen === 'auth') {
    return <AuthScreen onBack={() => setScreen('welcome')} />;
  }

  return (
    <div className="relative min-h-[100dvh] bg-[#0b1326] text-slate-100 font-['Plus_Jakarta_Sans'] selection:bg-amber-400 selection:text-slate-950 overflow-x-hidden">
      {/* Animated Ambient Background with Drifting Golden Particles */}
      <ShaderBackground intensity={0.8} />

      {/* Mobile Shell Wrapper */}
      <div className="relative z-10 max-w-md mx-auto min-h-[100dvh] flex flex-col px-4">
        {/* Header */}
        <Header
          onOpenSettings={() => setScreen('settings')}
          onOpenNotifications={() => setShowNotificationsDrawer(true)}
          onOpenProfile={() => {
            setScreen('app');
            setActiveTab('profile');
          }}
        />

        {/* Main Content Area */}
        <main className="flex-1 pt-20">
          {screen === 'settings' ? (
            <SettingsScreen onBack={() => setScreen('app')} />
          ) : (
            <>
              {activeTab === 'home' && (
                <HomeScreen
                  onNavigateToBhajans={() => setActiveTab('bhajans')}
                  onNavigateToHistory={() => setActiveTab('history')}
                />
              )}
              {activeTab === 'bhajans' && <BhajanManagerScreen />}
              {activeTab === 'history' && <PrayerHistoryScreen />}
              {activeTab === 'profile' && <ProfileScreen />}
            </>
          )}
        </main>
      </div>

      {/* Floating Glass Bottom Navigation (mounted at root stacking context for instant mobile paint) */}
      {screen === 'app' && (
        <BottomNav
          currentTab={activeTab}
          onSelectTab={(tab) => {
            setScreen('app');
            setActiveTab(tab);
          }}
        />
      )}

      {/* Scheduled Bhajan Auto-Play Toast */}
      {scheduledNotice && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md bg-amber-500/95 text-slate-950 px-4 py-2.5 rounded-2xl shadow-2xl flex items-center justify-between gap-2 text-xs font-semibold">
          <span>⏰ {scheduledNotice}</span>
          <button
            onClick={clearScheduledNotice}
            className="p-1 rounded-full hover:bg-black/10"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Global YouTube / Audio Player Modal (also triggered by daily scheduled auto-play) */}
      {activePlayerModalBhajan && (
        <AudioPlayerModal
          bhajan={activePlayerModalBhajan}
          onClose={closePlayerModal}
        />
      )}

      {/* Notifications Drawer */}
      {showNotificationsDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-[#131b2e] border-l border-white/10 h-full p-6 text-slate-100 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-white/10 mb-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-amber-300" />
                  <h3 className="font-['EB_Garamond'] text-xl font-semibold text-amber-100">
                    Notifications & Alerts
                  </h3>
                </div>
                <button
                  onClick={() => setShowNotificationsDrawer(false)}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => n.id && markNotificationRead(n.id)}
                      className={`p-3.5 rounded-2xl border text-xs transition-all ${
                        n.isRead
                          ? 'bg-white/5 border-white/5 text-slate-400'
                          : 'bg-amber-400/10 border-amber-400/30 text-slate-100 font-medium'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-amber-300">{n.title}</span>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#f2ca50]" />
                        )}
                      </div>
                      <p className="text-slate-300 leading-relaxed">{n.body}</p>
                      <span className="text-[10px] text-slate-500 mt-2 block">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 text-center py-6">No notifications yet.</p>
                )}
              </div>
            </div>

            <button
              onClick={() => setShowNotificationsDrawer(false)}
              className="w-full py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-xs text-slate-200 font-semibold"
            >
              Close Alerts
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BhajanProvider>
          <PrayerProvider>
            <MandirProvider>
              <AppContent />
            </MandirProvider>
          </PrayerProvider>
        </BhajanProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
