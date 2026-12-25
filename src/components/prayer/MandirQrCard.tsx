import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { QrCode, Download, Copy, Check, AlertTriangle } from 'lucide-react';
import { GlassCard } from '../common/GlassCard';

const DEFAULT_LIVE_URL = 'https://gen-lang-client-0542533039.web.app';

function getInitialQrUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_LIVE_URL;
  const origin = window.location.origin;
  if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
    return DEFAULT_LIVE_URL;
  }
  return origin;
}

export const MandirQrCard: React.FC = () => {
  const [targetUrl, setTargetUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('DIVINE_PRESENCE_QR_URL') || getInitialQrUrl();
    } catch {
      return getInitialQrUrl();
    }
  });
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const isLocalhost = /localhost|127\.0\.0\.1/i.test(targetUrl);

  useEffect(() => {
    const cleanUrl = targetUrl.trim();
    if (!cleanUrl) {
      setQrDataUrl('');
      return;
    }
    try {
      localStorage.setItem('DIVINE_PRESENCE_QR_URL', cleanUrl);
    } catch {
      // ignore storage errors
    }
    QRCode.toDataURL(cleanUrl, {
      width: 280,
      margin: 2,
      color: {
        dark: '#0b1326',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then(setQrDataUrl)
      .catch((err) => {
        console.warn('QR generation failed:', err);
        setQrDataUrl('');
      });
  }, [targetUrl]);

  const handleDownloadPrintable = async () => {
    if (!qrDataUrl) return;
    // Draw a crisp printable sticker PNG with title + QR + URL label
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 580;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background card
    ctx.fillStyle = '#0b1326';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Golden border
    ctx.strokeStyle = '#f2ca50';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

    // Heading
    ctx.fillStyle = '#f2ca50';
    ctx.font = 'bold 28px serif';
    ctx.textAlign = 'center';
    ctx.fillText('SMART MANDIR', canvas.width / 2, 74);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '16px sans-serif';
    ctx.fillText('Scan to open app & customize your bhajans', canvas.width / 2, 104);

    // White QR frame
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(90, 130, 300, 300);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 100, 140, 280, 280);

      ctx.fillStyle = '#fde68a';
      ctx.font = '15px monospace';
      const displayUrl = targetUrl.length > 38 ? `${targetUrl.slice(0, 35)}...` : targetUrl;
      ctx.fillText(displayUrl, canvas.width / 2, 475);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px sans-serif';
      ctx.fillText('Divine Presence • IoT Prayer Sanctuary', canvas.width / 2, 515);

      const link = document.createElement('a');
      link.download = 'smart-mandir-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = qrDataUrl;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <GlassCard className="p-4 space-y-4 border-amber-400/30">
      <div className="flex items-center gap-2.5">
        <QrCode className="w-5 h-5 text-amber-300" />
        <div>
          <span className="text-sm font-semibold text-slate-100 block">
            Mandir QR Code Sticker
          </span>
          <span className="text-[11px] text-slate-400">
            Print karke mandir par chipkayein — koi bhi scan karke app khol sakta hai
          </span>
        </div>
      </div>

      {/* URL Input */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-medium text-slate-300">
          App Link inside QR Code
        </label>
        <div className="flex gap-2">
          <input
            type="url"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="https://your-smart-mandir.vercel.app"
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-100 font-mono focus:border-amber-400 focus:outline-none"
          />
          <button
            onClick={handleCopy}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-amber-200 transition-colors"
            title="Copy URL"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {isLocalhost && (
          <p className="text-[10px] text-amber-300 flex items-start gap-1.5 bg-amber-500/10 border border-amber-400/25 rounded-lg p-2">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span>
              <strong>localhost</strong> dusre phone par nahi khulega! Permanent live link{' '}
              <button
                type="button"
                onClick={() => setTargetUrl(DEFAULT_LIVE_URL)}
                className="underline font-mono text-amber-200"
              >
                {DEFAULT_LIVE_URL}
              </button>{' '}
              use karein (har mobile par 4G/5G/Wi-Fi se khulega).
            </span>
          </p>
        )}
      </div>

      {/* QR Preview */}
      {qrDataUrl && (
        <div className="flex flex-col items-center gap-3 py-2">
          <div className="p-3 bg-white rounded-2xl shadow-xl border-2 border-amber-400/60">
            <img
              src={qrDataUrl}
              alt="Smart Mandir QR Code"
              className="w-48 h-48 block"
            />
          </div>
          <button
            onClick={handleDownloadPrintable}
            className="w-full py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg"
          >
            <Download className="w-4 h-4" />
            <span>Download Printable QR Sticker (PNG)</span>
          </button>
        </div>
      )}
    </GlassCard>
  );
};
