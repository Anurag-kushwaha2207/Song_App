import React, { useState } from 'react';
import { Star, LogOut, ChevronRight, User, Globe, Radio, Bell, Heart, Shield, Edit2, X, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { GlassCard } from '../components/common/GlassCard';
import { GlowButton } from '../components/common/GlowButton';

export const ProfileScreen: React.FC = () => {
  const { profile, logout, updateProfileData } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.displayName || 'Rahul');
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '');
  const [language, setLanguage] = useState(profile?.language || 'en');
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfileData({
        displayName,
        photoURL: photoURL || undefined,
        language
      });
      setIsEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const AVATAR_PRESETS = [
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDySjrzNiXylR-4fLtvmHvs0mtOrI-EyVXJM9g7R-NX2ghDmBch98-fzYmh9_aDiWfmBALb81MLqJHxpsUTISHH7oVox0E9oOmNkEPapfh3A3AWL2zfC4ju_Qu83uCKQU3c_DXEvMx1wS8PPdeWKD2lU19YuphzYnhawq-dAzmULfmNNPXWx1cDQ-jC_CCmCZBisOO43l4Lg_44WzdKUgYbq4ob-iKoK-8G_Ji4wzqJdrgQSZEb-nco',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCfPUdkzU5XYfO5LVVv1pdbCRryoSQiMoZ2VNFtNiX4PAuV64X38DorNkigqwAJH7i5_yGmvaUGvaTW5Zs77zfZmI0AAdpuDn6MKoIDgyXKQ_nvv4FYvlrolql8MZN8t6Ko3bXpNnsCAtL5wEJgffQM79a1cQEQn97SCNltfi6DfzuOAIFJar6ABuwdqLlgwHWdD2QOXDoe8pzKS6R09Kjoveoklwdo3uOCNjWMtd7iXf6R6ZlKPxx4',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCKzynmCY748lh-S5XfynGq9xWM0VTf7mDMoIkQQBvwkr3KcrTNqxZ9VdvUSNrPBQULYZxencTBg7UtTKYPbQSzhpwyUBHYKrM2CZqEmAby2H9ZarcfZzKohUhHRxLP3XRAq4NhOP9tgGol54j6sJxAGEAeVrRwCk0BPBudhUAHFVjQE4OLsy_fur2FODUNmb1XP3TYObyjgzkWKgF8xC2JnSKhDVjYacXaSltQ__V_A_71gImZghvY'
  ];

  return (
    <div className="space-y-6 pt-2 pb-24 animate-fadeIn">
      {/* Profile Avatar Header */}
      <section className="flex flex-col items-center text-center space-y-3">
        <div className="relative group">
          <div className="absolute inset-0 bg-amber-400/20 rounded-full blur-2xl group-hover:bg-amber-400/40 transition-all duration-700 pointer-events-none" />
          
          <div className="relative w-28 h-28 rounded-full border-2 border-amber-400 p-1 shadow-[0_0_30px_rgba(242,202,80,0.3)]">
            <img
              src={profile?.photoURL || AVATAR_PRESETS[0]}
              alt={profile?.displayName || 'Rahul'}
              className="w-full h-full rounded-full object-cover"
            />
          </div>

          <button
            onClick={() => setIsEditing(true)}
            className="absolute -bottom-1 right-0 p-2 rounded-full bg-amber-400 text-slate-950 shadow-lg hover:scale-110 transition-transform"
            title="Edit Profile"
          >
            <Edit2 className="w-3.5 h-3.5 font-bold" />
          </button>
        </div>

        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-amber-400/20 border border-amber-400/40 text-amber-300 rounded-full text-[11px] font-bold tracking-wider uppercase mb-1 shadow-[0_0_12px_rgba(242,202,80,0.2)]">
            <Star className="w-3 h-3 fill-amber-300" />
            <span>Premium Devotee</span>
          </div>
          <h2 className="font-['EB_Garamond'] text-3xl font-semibold text-slate-100">
            {profile?.displayName || 'Rahul'}
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            Journey started June 2023 • {profile?.email}
          </p>
        </div>
      </section>

      {/* Spiritual Stats Grid */}
      <section className="grid grid-cols-3 gap-3">
        <GlassCard className="p-3.5 text-center flex flex-col items-center justify-center">
          <span className="font-['EB_Garamond'] text-3xl font-bold text-amber-300">
            {profile?.stats?.daysMindful || 108}
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-tight mt-0.5">
            Days Mindful
          </span>
        </GlassCard>

        <GlassCard className="p-3.5 text-center flex flex-col items-center justify-center">
          <span className="font-['EB_Garamond'] text-3xl font-bold text-amber-300">
            {profile?.stats?.totalPrayers || 42}
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-tight mt-0.5">
            Total Prayers
          </span>
        </GlassCard>

        <GlassCard className="p-3.5 text-center flex flex-col items-center justify-center">
          <span className="font-['EB_Garamond'] text-3xl font-bold text-amber-300">
            {profile?.stats?.totalBhajans || 256}
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-tight mt-0.5">
            Bhajans
          </span>
        </GlassCard>
      </section>

      {/* Spiritual Journey Menu */}
      <section className="space-y-3">
        <h3 className="font-['Plus_Jakarta_Sans'] font-semibold text-xs uppercase tracking-wider text-amber-300 px-1">
          Spiritual Journey
        </h3>

        <div className="space-y-2">
          <GlassCard className="p-4 flex items-center justify-between hover:bg-white/5 cursor-pointer group">
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-amber-300" />
              <span className="text-sm font-medium text-slate-200">Spiritual Preferences</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </GlassCard>

          <GlassCard className="p-4 flex items-center justify-between hover:bg-white/5 cursor-pointer group">
            <div className="flex items-center gap-3">
              <Radio className="w-5 h-5 text-amber-300" />
              <span className="text-sm font-medium text-slate-200">Sensor Connectivity</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </GlassCard>

          <GlassCard className="p-4 flex items-center justify-between hover:bg-white/5 cursor-pointer group">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-amber-300" />
              <span className="text-sm font-medium text-slate-200">Notification Settings</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </GlassCard>
        </div>
      </section>

      {/* Log Out Button */}
      <div className="pt-4 flex justify-center">
        <button
          onClick={logout}
          className="flex items-center justify-center gap-2 px-8 py-3 rounded-full border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold text-sm transition-all shadow-md active:scale-95"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-md bg-[#131b2e] border border-amber-400/30 rounded-3xl p-6 text-slate-100 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-['EB_Garamond'] text-xl font-semibold text-amber-100">
                Update Profile
              </h3>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Devotee Name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Avatar Preset</label>
                <div className="flex gap-3">
                  {AVATAR_PRESETS.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt="Preset"
                      onClick={() => setPhotoURL(url)}
                      className={`w-12 h-12 rounded-full object-cover cursor-pointer border-2 transition-transform ${
                        photoURL === url ? 'border-amber-400 scale-110' : 'border-transparent opacity-70'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Custom Photo URL</label>
                <input
                  type="url"
                  value={photoURL}
                  onChange={(e) => setPhotoURL(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none text-slate-200"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi (हिंदी)</option>
                  <option value="sa">Sanskrit (संस्कृतम्)</option>
                  <option value="ta">Tamil (தமிழ்)</option>
                  <option value="te">Telugu (తెలుగు)</option>
                </select>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-2.5 rounded-full border border-white/10 text-xs font-medium text-slate-300"
                >
                  Cancel
                </button>
                <GlowButton type="submit" disabled={isSaving} className="flex-1 min-h-[40px] text-xs">
                  {isSaving ? 'Saving...' : 'Save Profile'}
                </GlowButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
