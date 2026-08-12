import React, { useState } from 'react';
import { X, Radio, Sparkles, CheckCircle2, Cpu, Activity } from 'lucide-react';
import { usePrayer } from '../../contexts/PrayerContext';
import { GlowButton } from '../common/GlowButton';

interface SimulateIotModalProps {
  onClose: () => void;
}

export const SimulateIotModal: React.FC<SimulateIotModalProps> = ({ onClose }) => {
  const { triggerIotSimulation, settings } = usePrayer();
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
      <div className="relative w-full max-w-md bg-[#131b2e] border border-amber-400/30 rounded-3xl p-6 text-slate-100 shadow-2xl space-y-5">
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-amber-300" />
            <h3 className="font-['EB_Garamond'] text-xl font-semibold text-amber-100">
              IoT Sensor Simulator
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-amber-400/10 border border-amber-400/20 rounded-2xl space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold text-amber-300">
            <span className="flex items-center gap-1.5">
              <Radio className="w-4 h-4 animate-pulse" />
              ESP32 Gesture Sensor Active
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px]">
              ONLINE
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            In production, the ESP32 hardware optical sensor detects when a devotee folds hands in prayer in front of the altar and sends an HTTPS trigger to Firebase.
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Simulated Prayer Event Title
          </label>
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none"
            placeholder="e.g. Evening Sandhya Gesture"
          />
        </div>

        {lastTriggered && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-xs text-emerald-300 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{lastTriggered}</span>
          </div>
        )}

        <div className="space-y-2 pt-2">
          <GlowButton
            onClick={handleSimulate}
            disabled={isTriggering}
            className="w-full py-3"
          >
            <Activity className="w-4 h-4 mr-1 animate-spin-slow" />
            {isTriggering ? 'Transmitting Event...' : 'Trigger IoT Prayer Event Now'}
          </GlowButton>
          <p className="text-[10px] text-center text-slate-400">
            API Endpoint Placeholder: {settings?.iotEndpoint || 'https://api.divinepresence.io/v1/iot/gesture-event'}
          </p>
        </div>
      </div>
    </div>
  );
};
