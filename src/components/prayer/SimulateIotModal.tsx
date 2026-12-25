import React, { useState } from 'react';
import { X, Radio, CheckCircle2, Cpu, Activity, RefreshCw } from 'lucide-react';
import { usePrayer } from '../../contexts/PrayerContext';
import { useMandir } from '../../contexts/MandirContext';
import { GlowButton } from '../common/GlowButton';

interface SimulateIotModalProps {
  onClose: () => void;
}

export const SimulateIotModal: React.FC<SimulateIotModalProps> = ({ onClose }) => {
  const { triggerIotSimulation } = usePrayer();
  const {
    connectionStatus,
    hardwareAlive,
    config,
    state,
    recentRadarFeed,
    reconnect,
  } = useMandir();
  const [customTitle, setCustomTitle] = useState('Folded Hands Prayer Gesture');
  const [isTriggering, setIsTriggering] = useState(false);
  const [lastTriggered, setLastTriggered] = useState<string | null>(null);

  const handleSimulate = async () => {
    setIsTriggering(true);
    try {
      const event = await triggerIotSimulation(customTitle);
      if (event) {
        setLastTriggered(`Success! Recorded prayer event at ${new Date().toLocaleTimeString()}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTriggering(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md bg-[#131b2e] border border-amber-400/30 rounded-3xl p-6 text-slate-100 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-amber-300" />
            <h3 className="font-['EB_Garamond'] text-xl font-semibold text-amber-100">
              Smart Mandir Hardware & Test
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live MQTT Hardware Status */}
        <div className="p-4 bg-amber-400/10 border border-amber-400/20 rounded-2xl space-y-2.5">
          <div className="flex justify-between items-center text-xs font-semibold text-amber-300">
            <span className="flex items-center gap-1.5">
              <Radio className="w-4 h-4 animate-pulse" />
              RCWL-0516 Radar • MQTT Bridge
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                connectionStatus === 'connected'
                  ? hardwareAlive
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-200'
                  : 'bg-rose-500/20 text-rose-300'
              }`}
            >
              {connectionStatus === 'connected'
                ? hardwareAlive
                  ? 'ESP32 LIVE'
                  : 'BROKER OK'
                : connectionStatus.toUpperCase()}
            </span>
          </div>

          <div className="text-[11px] font-mono text-slate-300 space-y-1">
            <div>Broker: <span className="text-amber-200">{config.brokerUrl}</span></div>
            <div>Topics: <span className="text-slate-200">{config.topicStatus}</span>, <span className="text-slate-200">{config.topicRadar}</span></div>
            <div>Last ESP32 packet: <span className="text-slate-200">{state.lastSeenAt ? new Date(state.lastSeenAt).toLocaleTimeString() : 'Waiting...'}</span></div>
          </div>

          <button
            onClick={() => reconnect()}
            className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] text-amber-200 flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            Reconnect MQTT
          </button>
        </div>

        {/* Live Radar Event Feed */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Live Radar Event Feed ({recentRadarFeed.length})
          </h4>
          {recentRadarFeed.length === 0 ? (
            <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-[11px] text-slate-400 italic">
              No live radar events received yet. Walk near the Smart Mandir or power it on to see real-time events here.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {recentRadarFeed.map((evt, idx) => (
                <div
                  key={`${evt.ts}-${idx}`}
                  className="flex justify-between items-center p-2.5 bg-white/5 rounded-xl text-[11px] border border-white/5"
                >
                  <span className={evt.event === 'devotee_entered' ? 'text-emerald-300 font-semibold' : 'text-slate-300'}>
                    {evt.event === 'devotee_entered' ? '● Devotee Entered' : '○ Devotee Left'}
                  </span>
                  <span className="text-slate-400 font-mono">
                    #{evt.footfall} • {new Date(evt.receivedAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Fallback Manual Simulator */}
        <div className="border-t border-white/10 pt-4 space-y-3">
          <label className="block text-xs font-medium text-slate-300">
            Manual Test Event (if hardware is off)
          </label>
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none"
            placeholder="e.g. Evening Sandhya Gesture"
          />

          {lastTriggered && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-xs text-emerald-300 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{lastTriggered}</span>
            </div>
          )}

          <GlowButton
            onClick={handleSimulate}
            disabled={isTriggering}
            className="w-full py-3"
          >
            <Activity className="w-4 h-4 mr-1 animate-spin-slow" />
            {isTriggering ? 'Recording Event...' : 'Simulate Prayer Event in Firestore'}
          </GlowButton>
        </div>
      </div>
    </div>
  );
};
