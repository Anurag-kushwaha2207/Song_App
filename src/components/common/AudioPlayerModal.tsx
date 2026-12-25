import React, { useState, useEffect } from 'react';
import { X, Play, Pause, ExternalLink, Music, Sparkles, Youtube, Download, CheckCircle2, Trash2, WifiOff } from 'lucide-react';
import { Bhajan } from '../../types';
import { useBhajans } from '../../contexts/BhajanContext';
import { extractYouTubeId, getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from '../../utils/youtube';
import { isAudioDownloaded, saveAudioOffline, deleteOfflineAudio, getOfflineAudioUrl } from '../../utils/offlineStorage';

interface AudioPlayerModalProps {
  bhajan: Bhajan | null;
  onClose: () => void;
}

export const AudioPlayerModal: React.FC<AudioPlayerModalProps> = ({ bhajan, onClose }) => {
  const { isPlaying, togglePlayPause, playbackProgress } = useBhajans();
  const [playMode, setPlayMode] = useState<'youtube' | 'audio'>('youtube');
  const [isDownloaded, setIsDownloaded] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [offlineBlobUrl, setOfflineBlobUrl] = useState<string | null>(null);
  const [downloadMessage, setDownloadMessage] = useState<string | null>(null);

  useEffect(() => {
    if (bhajan) {
      setPlayMode(extractYouTubeId(bhajan.youtubeUrl) ? 'youtube' : 'audio');
      checkOfflineStatus();
    }
  }, [bhajan]);

  const checkOfflineStatus = async () => {
    if (!bhajan) return;
    const downloaded = await isAudioDownloaded(bhajan.id || bhajan.title);
    setIsDownloaded(downloaded);
    if (downloaded) {
      const blobUrl = await getOfflineAudioUrl(bhajan.id || bhajan.title);
      setOfflineBlobUrl(blobUrl);
    }
  };

  const handleToggleOfflineDownload = async () => {
    if (!bhajan) return;
    const trackId = bhajan.id || bhajan.title;

    if (isDownloaded) {
      // Remove offline audio
      await deleteOfflineAudio(trackId);
      setIsDownloaded(false);
      setOfflineBlobUrl(null);
      setDownloadMessage("Offline copy removed");
      setTimeout(() => setDownloadMessage(null), 3000);
    } else {
      // Download audio for offline use
      setIsDownloading(true);
      setDownloadMessage("Downloading audio for offline playback...");

      const targetAudioUrl = bhajan.audioUrl;
      if (!targetAudioUrl) {
        setIsDownloading(false);
        setDownloadMessage("Add a direct MP3 URL to download for offline playback.");
        setTimeout(() => setDownloadMessage(null), 4000);
        return;
      }
      const success = await saveAudioOffline(trackId, bhajan.title, targetAudioUrl);

      setIsDownloading(false);
      if (success) {
        setIsDownloaded(true);
        const blobUrl = await getOfflineAudioUrl(trackId);
        setOfflineBlobUrl(blobUrl);
        setDownloadMessage("✓ Download Complete! Internet na hone par bhi chalega.");
      } else {
        setDownloadMessage("❌ Download failed. Check network link.");
      }
      setTimeout(() => setDownloadMessage(null), 4000);
    }
  };

  if (!bhajan) return null;

  const ytVideoId = extractYouTubeId(bhajan.youtubeUrl);
  const ytEmbedUrl = getYouTubeEmbedUrl(bhajan.youtubeUrl, true);
  const ytThumbnail = getYouTubeThumbnailUrl(bhajan.youtubeUrl);

  const displayImage = bhajan.imageUrl || ytThumbnail || 'https://images.unsplash.com/photo-1545128485-c400e7702796?auto=format&fit=crop&q=80&w=800';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md bg-[#131b2e] border border-amber-400/20 rounded-t-3xl sm:rounded-3xl p-6 text-slate-100 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Top Header */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-4 h-4" />
            <span>Devotional Audio & Video Sanctuary</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Container: YouTube Embed Player vs Cover Image */}
        {ytVideoId && playMode === 'youtube' ? (
          <div className="space-y-3 mb-6">
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-amber-400/30 shadow-2xl bg-black">
              <iframe
                key={ytVideoId}
                src={ytEmbedUrl || ''}
                title={bhajan.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <div className="flex justify-between items-center px-1">
              <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Playing Direct YouTube Stream
              </span>
              {bhajan.youtubeUrl && (
                <a
                  href={bhajan.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-amber-300 hover:underline flex items-center gap-1"
                >
                  <span>Open YouTube App</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="relative w-full aspect-square max-h-64 rounded-2xl overflow-hidden border border-amber-400/20 shadow-2xl mb-6 mx-auto group">
            <img
              src={displayImage}
              alt={bhajan.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1326] via-transparent to-transparent opacity-80" />

            <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
              <span className="px-3 py-1 bg-amber-400/20 backdrop-blur-md text-amber-300 border border-amber-400/30 rounded-full text-xs font-semibold">
                {bhajan.dayOfWeek}
              </span>
              {bhajan.youtubeUrl && (
                <button
                  onClick={() => setPlayMode('youtube')}
                  className="flex items-center gap-1.5 text-xs text-slate-950 font-bold bg-amber-400 hover:bg-amber-300 px-3 py-1.5 rounded-full shadow-lg transition-transform active:scale-95"
                >
                  <Youtube className="w-4 h-4 fill-slate-950" />
                  <span>Switch to YouTube Player</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Title & Singer */}
        <div className="text-center space-y-1 mb-4">
          <h3 className="font-['EB_Garamond'] text-2xl font-semibold text-amber-100">
            {bhajan.title}
          </h3>
          <p className="text-sm text-slate-400 font-medium">{bhajan.singer}</p>
        </div>

        {/* Offline Download Section */}
        <div className="p-3 bg-white/5 border border-white/10 rounded-2xl space-y-2 mb-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-amber-300" />
              <span className="text-xs font-semibold text-slate-200">
                Offline Playback Mode
              </span>
            </div>

            <button
              onClick={handleToggleOfflineDownload}
              disabled={isDownloading}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isDownloaded
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-red-500/20 hover:text-red-300'
                  : 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-md'
              }`}
            >
              {isDownloading ? (
                <>
                  <span className="w-3 h-3 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
                  <span>Downloading...</span>
                </>
              ) : isDownloaded ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Saved Offline (Delete)</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download MP3</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-slate-400 leading-snug">
            {isDownloaded
              ? '✓ Song downloaded to device memory. Internet na hone par bhi chalega.'
              : 'Download song to device memory so it plays even when offline with no internet connection.'}
          </p>

          {downloadMessage && (
            <div className="text-xs font-semibold text-amber-300 pt-1 animate-fadeIn">
              {downloadMessage}
            </div>
          )}
        </div>

        {/* Audio Progress Bar (if audio mode) */}
        {playMode === 'audio' && (
          <div className="space-y-2 mb-6">
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden relative cursor-pointer">
              <div
                className="h-full bg-amber-400 shadow-[0_0_12px_#f2ca50] transition-all duration-300"
                style={{ width: `${playbackProgress}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>{isDownloaded ? 'Offline Loaded' : 'Streaming'}</span>
              <span>MP3 / AAC</span>
            </div>

            {/* Offline Blob Audio Element */}
            {offlineBlobUrl && (
              <audio
                controls
                src={offlineBlobUrl}
                className="w-full mt-2 h-10 rounded-lg accent-amber-400"
              />
            )}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 mb-6">
          {ytVideoId && (
            <button
              onClick={() => setPlayMode(playMode === 'youtube' ? 'audio' : 'youtube')}
              className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition-all border ${
                playMode === 'youtube'
                  ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Youtube className="w-4 h-4 text-red-500 fill-red-500" />
              <span>{playMode === 'youtube' ? 'YouTube Player Active' : 'Switch to Audio Stream'}</span>
            </button>
          )}

          {playMode === 'audio' && !offlineBlobUrl && (
            <button
              onClick={togglePlayPause}
              className="w-14 h-14 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-[0_0_25px_rgba(242,202,80,0.5)] hover:scale-105 active:scale-95 transition-all"
            >
              {isPlaying ? (
                <Pause className="w-7 h-7 fill-slate-950" />
              ) : (
                <Play className="w-7 h-7 fill-slate-950 ml-0.5" />
              )}
            </button>
          )}
        </div>

        {/* Description / Sacred Verse */}
        {bhajan.description && (
          <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 leading-relaxed italic text-center">
            "{bhajan.description}"
          </div>
        )}
      </div>
    </div>
  );
};
