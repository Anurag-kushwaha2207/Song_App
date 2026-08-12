import React, { useState, useEffect } from 'react';
import { X, Upload, Link, Music, Image as ImageIcon, Sparkles, Youtube, Download, CheckCircle2 } from 'lucide-react';
import { Bhajan, WeekDay } from '../../types';
import { GlowButton } from '../common/GlowButton';
import { extractYouTubeId, getYouTubeThumbnailUrl } from '../../utils/youtube';

interface BhajanFormModalProps {
  initialDay: WeekDay;
  editingBhajan?: Bhajan | null;
  onClose: () => void;
  onSave: (data: Omit<Bhajan, 'userId'>) => Promise<void>;
}

const WEEKDAYS: WeekDay[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const BhajanFormModal: React.FC<BhajanFormModalProps> = ({
  initialDay,
  editingBhajan,
  onClose,
  onSave
}) => {
  const [dayOfWeek, setDayOfWeek] = useState<WeekDay>(initialDay);
  const [title, setTitle] = useState('');
  const [singer, setSinger] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingBhajan) {
      setDayOfWeek(editingBhajan.dayOfWeek);
      setTitle(editingBhajan.title || '');
      setSinger(editingBhajan.singer || '');
      setYoutubeUrl(editingBhajan.youtubeUrl || '');
      setAudioUrl(editingBhajan.audioUrl || '');
      setImageUrl(editingBhajan.imageUrl || '');
      setDescription(editingBhajan.description || '');
    } else {
      setDayOfWeek(initialDay);
    }
  }, [editingBhajan, initialDay]);

  // Handle YouTube URL change and auto-extract thumbnail
  const handleYoutubeUrlChange = (val: string) => {
    setYoutubeUrl(val);
    const thumb = getYouTubeThumbnailUrl(val);
    if (thumb && (!imageUrl || imageUrl.includes('youtube.com/vi'))) {
      setImageUrl(thumb);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalYtUrl = youtubeUrl.trim();
    const ytThumb = getYouTubeThumbnailUrl(finalYtUrl);
    const finalImgUrl = imageUrl.trim() || ytThumb || 'https://images.unsplash.com/photo-1545128485-c400e7702796?auto=format&fit=crop&q=80&w=800';

    setIsSubmitting(true);
    try {
      await onSave({
        id: editingBhajan?.id,
        dayOfWeek,
        title: title.trim(),
        singer: singer.trim() || 'Traditional',
        youtubeUrl: finalYtUrl,
        audioUrl: audioUrl.trim() || 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3',
        imageUrl: finalImgUrl,
        description: description.trim(),
        createdTime: editingBhajan?.createdTime || new Date().toISOString(),
        updatedTime: new Date().toISOString()
      });
      onClose();
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#131b2e] border border-amber-400/30 rounded-3xl p-6 text-slate-100 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
          <div>
            <span className="text-[11px] font-semibold text-amber-300 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {editingBhajan ? 'Edit Bhajan Slot' : 'Curate Devotional Slot'}
            </span>
            <h3 className="font-['EB_Garamond'] text-2xl font-semibold text-amber-100 mt-1">
              {dayOfWeek} Devotion
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Day Picker */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Day of Week</label>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {WEEKDAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDayOfWeek(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    dayOfWeek === d
                      ? 'bg-amber-400 text-slate-950 shadow-[0_0_12px_#f2ca50]'
                      : 'bg-white/5 border border-white/10 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Bhajan Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Achyutam Keshavam / Hanuman Chalisa"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none transition-colors"
            />
          </div>

          {/* Singer */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Singer / Artist</label>
            <input
              type="text"
              value={singer}
              onChange={(e) => setSinger(e.target.value)}
              placeholder="e.g. Anup Jalota / Gulshan Kumar / Traditional"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none transition-colors"
            />
          </div>

          {/* YouTube Link */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-medium text-slate-300">YouTube URL / Video Link</label>
              <span className="text-[10px] text-amber-300 font-semibold flex items-center gap-1">
                <Youtube className="w-3 h-3 text-red-400" /> Direct Link Supported
              </span>
            </div>
            <div className="relative">
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => handleYoutubeUrlChange(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=a3_24C3f5G8"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none transition-colors"
              />
              <Link className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            </div>
          </div>

          {/* Audio Link */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-medium text-slate-300">Audio Stream URL (MP3 / AAC)</label>
              <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                <Download className="w-3 h-3" /> Offline Save Supported
              </span>
            </div>
            <div className="relative">
              <input
                type="url"
                value={audioUrl}
                onChange={(e) => setAudioUrl(e.target.value)}
                placeholder="https://example.com/audio.mp3"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none transition-colors"
              />
              <Music className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              💡 Is MP3 file ko player screen par <strong>"Download MP3"</strong> button dabakar offline device storage me save kar sakte hain taaki bina internet ke chal sake.
            </p>
          </div>

          {/* Image Link */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Cover Image URL</label>
            <div className="relative">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/cover.jpg"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none transition-colors"
              />
              <ImageIcon className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Description / Sacred Reflection</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Sacred chant description or spiritual meaning..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none transition-colors resize-none"
            />
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-white/10 rounded-full text-xs font-semibold text-slate-300 hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <GlowButton
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="flex-1 py-3 text-xs"
            >
              {isSubmitting ? 'Saving Slot...' : 'Save Slot'}
            </GlowButton>
          </div>
        </form>
      </div>
    </div>
  );
};
