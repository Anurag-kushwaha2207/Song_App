import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Users,
  Music2,
  Radio,
  RefreshCw,
  Activity,
  Wifi,
  WifiOff,
  Flame,
} from 'lucide-react';
import { useMandir } from '../../contexts/MandirContext';
import { GlassCard } from '../common/GlassCard';

interface SmartMandirControlProps {
  onOpenSimulator?: () => void;
}

function formatUptime(seconds: number): string {
  if (!seconds) return '--';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export const SmartMandirControl: React.FC<SmartMandirControlProps> = ({
  onOpenSimulator,
}) => {
  const {
    connectionStatus,
    hardwareAlive,
    state,
    autoPlayOnPresence,
    setAutoPlayOnPresence,
    simulatePresence,
    togglePlay,
    next,
    prev,
    setVolume,
    playTrack,
    reconnect,
  } = useMandir();

  const [trackInput, setTrackInput] = useState('');
  const [commandToast, setCommandToast] = useState<string | null>(null);

  const isBrokerConnected = connectionStatus === 'connected';
  const isConnecting = connectionStatus === 'connecting';

  const flashToast = (msg: string) => {
    setCommandToast(msg);
    window.setTimeout(() => setCommandToast(null), 1800);
  };

  const handleAction = (fn: () => boolean, label: string) => {
    const sent = fn();
    flashToast(sent ? `${label} sent to Mandir` : 'MQTT offline — reconnect first');
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(trackInput, 10);
    if (!num || num < 1) return;
    handleAction(() => playTrack(num), `Track #${num}`);
    setTrackInput('');
  };

  return (
    <GlassCard className="relative overflow-hidden p-5 space-y-5 border-amber-400/25">
      {/* Warm ambient glow */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          state.isPlaying || state.devoteePresent ? 'opacity-100' : 'opacity-30'
        } bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.18),transparent_65%)]`}
      />

      {/* Header row: Title + live MQTT badge */}
      <div className="relative z-10 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300/90 flex items-center gap-1.5">
            <Radio className="w-3 h-3" />
            Smart Mandir Pro v3.5
          </span>
          <h3 className="font-['EB_Garamond'] text-xl font-semibold text-amber-100 leading-tight">
            Live Hardware Control
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1.5 border ${
              isBrokerConnected
                ? hardwareAlive
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                : isConnecting
                ? 'bg-sky-500/15 border-sky-400/30 text-sky-200'
                : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
            }`}
            title={
              isBrokerConnected
                ? hardwareAlive
                  ? 'MQTT connected & ESP32 status received'
                  : 'MQTT broker connected — waiting for ESP32 heartbeat'
                : 'MQTT disconnected'
            }
          >
            {isBrokerConnected ? (
              <span
                className={`w-2 h-2 rounded-full ${
                  hardwareAlive
                    ? 'bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse'
                    : 'bg-amber-300'
                }`}
              />
            ) : isConnecting ? (
              <RefreshCw className="w-2.5 h-2.5 animate-spin" />
            ) : (
              <WifiOff className="w-2.5 h-2.5" />
            )}
            <span>
              {isBrokerConnected
                ? hardwareAlive
                  ? 'LIVE'
                  : 'WAITING ESP32'
                : isConnecting
                ? 'CONNECTING'
                : 'OFFLINE'}
            </span>
          </div>

          <button
            onClick={() => reconnect()}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
            title="Reconnect MQTT"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isConnecting ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Divine Om Aura Orb */}
      <div className="relative z-10 flex flex-col items-center py-2">
        <div
          className={`w-28 h-28 rounded-full flex items-center justify-center border transition-all duration-700 ${
            state.isPlaying
              ? 'bg-gradient-to-br from-orange-500 via-amber-500 to-red-700 border-amber-200/70 shadow-[0_0_45px_rgba(255,140,0,0.55),inset_0_0_25px_rgba(255,220,120,0.45)] scale-105'
              : state.devoteePresent
              ? 'bg-gradient-to-br from-amber-700/80 to-orange-950 border-amber-400/50 shadow-[0_0_28px_rgba(245,158,11,0.35)]'
              : 'bg-gradient-to-br from-slate-800/90 to-[#140a05] border-amber-400/20 shadow-[0_0_20px_rgba(255,100,0,0.12)]'
          }`}
        >
          <span
            className={`text-5xl select-none transition-all duration-500 ${
              state.isPlaying
                ? 'text-white drop-shadow-[0_0_16px_rgba(255,230,150,0.9)] animate-pulse'
                : 'text-amber-200/85'
            }`}
          >
            ॐ
          </span>
        </div>

        {/* Presence pill */}
        <div
          className={`mt-3 px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 border transition-all ${
            state.devoteePresent
              ? 'bg-amber-400/20 border-amber-300/45 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.25)]'
              : 'bg-white/5 border-white/10 text-slate-400'
          }`}
        >
          {state.devoteePresent ? (
            <>
              <Flame className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>Devotee Present • Aura Active</span>
            </>
          ) : (
            <>
              <Wifi className="w-3 h-3 opacity-60" />
              <span>
                {hardwareAlive
                  ? `Mandir Peaceful • Uptime ${formatUptime(state.uptimeSeconds)}`
                  : 'Power on ESP32 Mandir to sync live'}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Live Stats Grid */}
      <div className="relative z-10 grid grid-cols-3 gap-2.5">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-2.5 text-center">
          <Music2 className="w-4 h-4 text-amber-300 mx-auto mb-1" />
          <div className="text-lg font-bold text-slate-100 leading-none">
            {hardwareAlive ? state.currentTrack : '-'}
            {hardwareAlive && state.totalTracks < 255 ? (
              <span className="text-[11px] text-slate-400 font-normal">/{state.totalTracks}</span>
            ) : null}
          </div>
          <div className="text-[9px] text-slate-400 uppercase tracking-wider mt-1">Track</div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-2.5 text-center">
          <Users className="w-4 h-4 text-amber-300 mx-auto mb-1" />
          <div className="text-lg font-bold text-slate-100 leading-none">
            {state.footfallToday}
          </div>
          <div className="text-[9px] text-slate-400 uppercase tracking-wider mt-1">Footfall</div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-2.5 text-center">
          <Activity
            className={`w-4 h-4 mx-auto mb-1 ${
              state.motionDetected ? 'text-emerald-400 animate-pulse' : 'text-slate-400'
            }`}
          />
          <div
            className={`text-xs font-bold leading-5 ${
              state.motionDetected ? 'text-emerald-300' : 'text-slate-300'
            }`}
          >
            {hardwareAlive ? (state.motionDetected ? 'MOTION' : 'STILL') : '--'}
          </div>
          <div className="text-[9px] text-slate-400 uppercase tracking-wider mt-1">Radar</div>
        </div>
      </div>

      {/* Hardware Playback Controls */}
      <div className="relative z-10 flex items-center justify-center gap-5">
        <button
          onClick={() => handleAction(prev, 'Previous track')}
          disabled={!isBrokerConnected}
          className="w-11 h-11 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-slate-100 flex items-center justify-center active:scale-90 transition-all disabled:opacity-40"
          title="Previous track on DFPlayer"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        <button
          onClick={() =>
            handleAction(togglePlay, state.isPlaying ? 'Pause' : 'Play')
          }
          disabled={!isBrokerConnected}
          className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center shadow-[0_10px_24px_rgba(249,115,22,0.4)] hover:shadow-[0_12px_28px_rgba(249,115,22,0.55)] active:scale-95 transition-all disabled:opacity-40"
          title={state.isPlaying ? 'Pause DFPlayer' : 'Play DFPlayer'}
        >
          {state.isPlaying ? (
            <Pause className="w-7 h-7 fill-white" />
          ) : (
            <Play className="w-7 h-7 fill-white ml-0.5" />
          )}
        </button>

        <button
          onClick={() => handleAction(next, 'Next track')}
          disabled={!isBrokerConnected}
          className="w-11 h-11 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-slate-100 flex items-center justify-center active:scale-90 transition-all disabled:opacity-40"
          title="Next track on DFPlayer"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Hardware Volume Slider (0 - 20 per main.ino) */}
      <div className="relative z-10 flex items-center gap-3 bg-black/30 border border-white/5 rounded-2xl px-4 py-2.5">
        {state.volume === 0 ? (
          <VolumeX className="w-4 h-4 text-slate-400 flex-shrink-0" />
        ) : (
          <Volume2 className="w-4 h-4 text-amber-300 flex-shrink-0" />
        )}
        <input
          type="range"
          min={0}
          max={20}
          value={state.volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          disabled={!isBrokerConnected}
          className="flex-1 accent-amber-400 cursor-pointer disabled:opacity-40"
          aria-label="Mandir Speaker Volume"
        />
        <span className="text-xs font-mono font-semibold text-amber-200 w-10 text-right">
          {state.volume}/20
        </span>
      </div>

      {/* Auto-Play on Presence Toggle + Quick Test */}
      <div className="relative z-10 p-3 rounded-2xl bg-amber-400/10 border border-amber-400/25 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold text-amber-200 block">
              Auto-Play on Mandir Presence
            </span>
            <span className="text-[10px] text-slate-300 leading-tight block">
              Samne jaane par aaj ka bhajan chalu • hatne par band
            </span>
          </div>
          <button
            onClick={() => setAutoPlayOnPresence(!autoPlayOnPresence)}
            className={`w-11 h-6 rounded-full transition-colors relative p-1 flex-shrink-0 ${
              autoPlayOnPresence ? 'bg-emerald-400' : 'bg-slate-700'
            }`}
            title="Toggle auto-play when standing in front of Mandir"
          >
            <div
              className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                autoPlayOnPresence ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              simulatePresence(true);
              flashToast('Entered — auto-playing today’s bhajan!');
            }}
            className="flex-1 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-[10px] font-semibold transition-all"
          >
            Test: Samne Gaye (Play)
          </button>
          <button
            onClick={() => {
              simulatePresence(false);
              flashToast('Left — song stopped!');
            }}
            className="flex-1 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-[10px] font-semibold transition-all"
          >
            Test: Hat Gaye (Stop)
          </button>
        </div>
      </div>

      {/* Direct track jump + Test Simulator link */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
        <form onSubmit={handleTrackSubmit} className="flex items-center gap-1.5">
          <input
            type="number"
            min={1}
            max={Math.max(1, state.totalTracks)}
            value={trackInput}
            onChange={(e) => setTrackInput(e.target.value)}
            placeholder="Track #"
            disabled={!isBrokerConnected}
            className="w-20 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none disabled:opacity-40"
          />
          <button
            type="submit"
            disabled={!isBrokerConnected || !trackInput}
            className="px-2.5 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-200 text-[11px] font-semibold transition-all disabled:opacity-40"
          >
            Jump
          </button>
        </form>

        {onOpenSimulator && (
          <button
            onClick={onOpenSimulator}
            className="text-[11px] text-slate-400 hover:text-amber-300 transition-colors underline underline-offset-2"
          >
            Test / Radar Log
          </button>
        )}
      </div>

      {/* Feedback Toast */}
      {commandToast && (
        <div className="relative z-10 text-center text-[11px] font-medium text-amber-200 bg-amber-500/15 border border-amber-400/30 rounded-xl py-1.5 px-3">
          {commandToast}
        </div>
      )}
    </GlassCard>
  );
};
