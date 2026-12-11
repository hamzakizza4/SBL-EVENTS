import React, { useState } from 'react';
import { useAdminContentSync } from '../context/AdminContentSyncContext';
import { useApp } from '../context/AppContext';
import { VideoReel, TikTokSectionConfig } from '../types';
import {
  Film,
  Sparkles,
  ExternalLink,
  Plus,
  Trash2,
  Edit3,
  Play,
  RotateCcw,
  Save,
  Flame,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageWithSkeleton } from './ImageWithSkeleton';
import { HoldToDeleteButton } from './HoldToDeleteButton';
import { CURATED_SERVICE_IMAGE_PRESETS } from '../data/curatedPresets';

export const AdminTikTokSection: React.FC = () => {
  const {
    videoReels,
    tiktokConfig,
    addVideoReel,
    updateVideoReel,
    deleteVideoReel,
    resetVideoReelsToDefault,
    updateTikTokConfig,
    resetTikTokConfigToDefault,
  } = useAdminContentSync();

  const { showToast } = useApp();

  const [configForm, setConfigForm] = useState<TikTokSectionConfig>(tiktokConfig);
  const [isConfigDirty, setIsConfigDirty] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [confirmResetConfig, setConfirmResetConfig] = useState(false);
  const [confirmResetReels, setConfirmResetReels] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingReel, setEditingReel] = useState<VideoReel | null>(null);
  const [reelForm, setReelForm] = useState<Partial<VideoReel>>({
    title: '',
    category: 'Dome Tents',
    thumbnail: '',
    videoUrl: '',
    duration: '0:45',
    viewsCount: '15.2K',
    likesCount: '1.8K',
    badge: 'Trending Live',
    tiktokHandle: '@sbleventsug',
    description: '',
    audioTranscriptNotes: '',
  });

  const [deleteTargetReel, setDeleteTargetReel] = useState<VideoReel | null>(null);
  const [previewReel, setPreviewReel] = useState<VideoReel | null>(null);

  React.useEffect(() => {
    setConfigForm(tiktokConfig);
    setIsConfigDirty(false);
  }, [tiktokConfig]);

  const defaultThumb = CURATED_SERVICE_IMAGE_PRESETS[0]?.url || '';

  const handleConfigChange = (field: keyof TikTokSectionConfig, value: string | boolean) => {
    setConfigForm((prev) => ({ ...prev, [field]: value }));
    setIsConfigDirty(true);
  };

  const handleSaveConfig = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSavingConfig(true);
    try {
      await updateTikTokConfig(configForm);
      setIsConfigDirty(false);
      showToast('TikTok Hub Saved', 'Live showcase configuration updated and synchronized.', 'success');
    } catch {
      showToast('Error', 'Failed to save TikTok section settings.', 'error');
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleResetConfig = async () => {
    if (!confirmResetConfig) {
      setConfirmResetConfig(true);
      setTimeout(() => setConfirmResetConfig(false), 3500);
      return;
    }
    setConfirmResetConfig(false);
    await resetTikTokConfigToDefault();
    showToast('Defaults Restored', 'TikTok showcase content reset to defaults.', 'info');
  };

  const openAddReelModal = () => {
    setEditingReel(null);
    setReelForm({
      title: '',
      category: 'Dome Tents',
      thumbnail: defaultThumb,
      videoUrl: configForm.profileUrl || 'https://www.tiktok.com/@sbleventsug',
      duration: '0:45',
      viewsCount: '10.5K',
      likesCount: '1.2K',
      badge: 'Uganda Rigging',
      tiktokHandle: configForm.tiktokHandle || '@sbleventsug',
      description: '',
      audioTranscriptNotes: '',
    });
    setIsAddEditModalOpen(true);
  };

  const openEditReelModal = (reel: VideoReel) => {
    setEditingReel(reel);
    setReelForm({ ...reel });
    setIsAddEditModalOpen(true);
  };

  const handleSaveReel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reelForm.title?.trim()) {
      showToast('Validation Error', 'Please enter a video reel title.', 'error');
      return;
    }

    try {
      if (editingReel) {
        await updateVideoReel(editingReel.id, reelForm);
        showToast('Video Reel Updated', `"${reelForm.title}" has been saved.`, 'success');
      } else {
        await addVideoReel({
          title: reelForm.title || 'SBL Event Live Highlight',
          category: reelForm.category || 'Dome Tents',
          thumbnail: reelForm.thumbnail || defaultThumb,
          videoUrl: reelForm.videoUrl || configForm.profileUrl || configForm.tiktokUrl,
          tiktokUrl: reelForm.tiktokUrl || reelForm.videoUrl || configForm.tiktokUrl || 'https://vm.tiktok.com/ZS9BfEAJpnj3Y-51DZa/',
          duration: reelForm.duration || '0:30',
          viewsCount: reelForm.viewsCount || '10K',
          likesCount: reelForm.likesCount || '1K',
          badge: reelForm.badge || 'Uganda Rigging',
          tiktokHandle: reelForm.tiktokHandle || configForm.tiktokHandle || '@sbleventsug',
          hotline: reelForm.hotline || configForm.hotline || '0752420911',
          location: reelForm.location || 'Masaka & Lwengo Depot, Uganda',
          equipmentHighlights: reelForm.equipmentHighlights || ['Mega Tent Rigging', 'Line Array Sound', 'Moving Beams'],
          description: reelForm.description || '',
          audioTranscriptNotes: reelForm.audioTranscriptNotes || '',
        });
        showToast('Video Reel Created', 'New TikTok clip added to the live showcase.', 'success');
      }
      setIsAddEditModalOpen(false);
    } catch {
      showToast('Save Error', 'Failed to save video reel.', 'error');
    }
  };

  const handleDeleteReel = async () => {
    if (!deleteTargetReel) return;
    try {
      await deleteVideoReel(deleteTargetReel.id);
      showToast('Reel Removed', `"${deleteTargetReel.title}" deleted from TikTok hub.`, 'warning');
      setDeleteTargetReel(null);
    } catch {
      showToast('Delete Error', 'Failed to remove reel.', 'error');
    }
  };

  const handleResetReels = async () => {
    if (!confirmResetReels) {
      setConfirmResetReels(true);
      setTimeout(() => setConfirmResetReels(false), 3500);
      return;
    }
    setConfirmResetReels(false);
    await resetVideoReelsToDefault();
    showToast('Reels Cleared', 'All showcase video reels have been cleared.', 'info');
  };

  const categories = ['all', ...Array.from(new Set(videoReels.map((r) => r.category || 'General')))];

  const filteredReels = videoReels.filter((reel) => {
    const matchesSearch =
      reel.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (reel.description && reel.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (reel.category && reel.category.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = categoryFilter === 'all' || reel.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-8 text-[#18203B]">
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/20 shadow-[0_18px_40px_-24px_rgba(56,72,128,0.24)]">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4E458E]">
            <Film className="w-4 h-4" />
            <span>Editable TikTok Live Hub &amp; Reels</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#18203B] tracking-[-0.03em] font-['Syne']">
            "Experience SBL Live on TikTok" Manager
          </h2>
          <p className="text-xs sm:text-sm text-[#566085] max-w-2xl leading-relaxed">
            Customize the live TikTok showcase section on the homepage. Edit titles, badge text, counters, profile links, and video reels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={openAddReelModal}
            className="tactile-pill-btn px-4 py-2.5 text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Reel</span>
          </button>

          <button
            type="button"
            onClick={handleResetReels}
            className={`px-3.5 py-2.5 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              confirmResetReels ? 'btn-effect-peach' : 'btn-effect-glass-3d'
            }`}
            title="Clear all video reels"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#4E458E]" />
            <span>{confirmResetReels ? 'Click Again to Clear' : 'Clear Reels'}</span>
          </button>

          <a
            href={configForm.profileUrl || 'https://www.tiktok.com/@sbleventsug'}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-effect-magnetic-outline px-3.5 py-2.5 text-[#4E458E] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Live Profile</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* SECTION 1: SECTION COPY & CONFIGURATION EDITOR */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/20 space-y-6">
        <div className="flex items-center justify-between border-b border-[#5C6CA8]/14 pb-4 flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EFEAF9] text-[#4E458E] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                Homepage Showcase Settings
              </h3>
              <p className="text-xs text-[#566085]">
                Updates headlines, badges, and links shown directly to visitors.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetConfig}
              className="btn-effect-magnetic-outline px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {confirmResetConfig ? 'Confirm Reset Defaults?' : 'Reset Copy Defaults'}
            </button>
            <button
              type="button"
              onClick={() => handleSaveConfig()}
              disabled={!isConfigDirty && !isSavingConfig}
              className={`px-4 py-1.5 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                isConfigDirty ? 'btn-effect-shimmer' : 'btn-effect-glass-3d opacity-60'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSavingConfig ? 'Saving...' : isConfigDirty ? 'Save Changes' : 'Saved'}</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-[#566085] flex items-center justify-between">
              <span>Section Main Title</span>
              <span className="text-[11px] font-mono">Displayed as H2 headline</span>
            </label>
            <input
              type="text"
              value={configForm.title}
              onChange={(e) => handleConfigChange('title', e.target.value)}
              placeholder="Experience SBL Live on TikTok"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 text-sm font-semibold focus:outline-none focus:border-[#4E458E]"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-[#566085]">
              Section Subtitle &amp; Highlights Description
            </label>
            <textarea
              rows={2}
              value={configForm.subtitle}
              onChange={(e) => handleConfigChange('subtitle', e.target.value)}
              placeholder="Watch real live setups in Masaka, Lwengo & across Uganda..."
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#4E458E]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#566085]">
              Badge Label Text
            </label>
            <input
              type="text"
              value={configForm.badgeText || ''}
              onChange={(e) => handleConfigChange('badgeText', e.target.value)}
              placeholder="Official TikTok Hub · 70,000+ Impressions"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 text-xs font-medium focus:outline-none focus:border-[#4E458E]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#566085]">
              TikTok Handle
            </label>
            <input
              type="text"
              value={configForm.tiktokHandle}
              onChange={(e) => handleConfigChange('tiktokHandle', e.target.value)}
              placeholder="@sbleventsug"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 text-xs font-medium focus:outline-none focus:border-[#4E458E] font-mono"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-[#566085] flex items-center justify-between">
              <span>Official TikTok Link / Profile URL</span>
              <span className="text-[11px] font-mono">Destination link</span>
            </label>
            <input
              type="url"
              value={configForm.profileUrl}
              onChange={(e) => handleConfigChange('profileUrl', e.target.value)}
              placeholder="https://vm.tiktok.com/ZS9BfEAJpnj3Y-51DZa/"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 text-xs font-medium focus:outline-none focus:border-[#4E458E] font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#566085]">
              Followers Counter Label
            </label>
            <input
              type="text"
              value={configForm.followersCount || ''}
              onChange={(e) => handleConfigChange('followersCount', e.target.value)}
              placeholder="48.5K+ Followers"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 text-xs font-medium focus:outline-none focus:border-[#4E458E]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#566085]">
              Likes Counter Label
            </label>
            <input
              type="text"
              value={configForm.likesCount || ''}
              onChange={(e) => handleConfigChange('likesCount', e.target.value)}
              placeholder="340K+ Likes"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 text-xs font-medium focus:outline-none focus:border-[#4E458E]"
            />
          </div>

          <div className="p-4 rounded-2xl bg-[#F4F8FE] flex items-center justify-between md:col-span-2 gap-3">
            <div>
              <span className="text-xs font-bold text-[#18203B] block">
                Broadcast "Live Now on TikTok" Status Badge
              </span>
              <span className="text-[11px] text-[#566085]">
                Activates the live broadcast indicator on the homepage when crews are streaming.
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleConfigChange('isLiveNow', !configForm.isLiveNow)}
              className={`px-4 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                configForm.isLiveNow ? 'btn-effect-peach' : 'btn-effect-magnetic-outline'
              }`}
            >
              {configForm.isLiveNow ? 'LIVE ON' : 'OFFLINE'}
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 2: VIDEO REELS MANAGEMENT (Strict 2-at-a-time Grid) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#18203B] font-['Syne'] tracking-[-0.02em]">
              Video Reels Showcase ({videoReels.length} Clips)
            </h3>
            <p className="text-xs text-[#566085]">
              Add, edit, or remove showcase reels displayed in 2-column showcase rows.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="text"
              placeholder="Search reels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-xs text-[#18203B] placeholder-[#566085]/60 focus:outline-none focus:border-[#4E458E] w-40 sm:w-52"
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-xs text-[#18203B] focus:outline-none focus:border-[#4E458E] cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c} value={c} className="capitalize">
                  {c === 'all' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 2-Column Video Reels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredReels.map((reel) => (
            <div
              key={reel.id}
              className="p-4 rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/20 hover:border-[#4E458E]/40 transition-all flex flex-col justify-between space-y-3 group shadow-[0_14px_34px_-22px_rgba(56,72,128,0.2)]"
            >
              <div className="relative h-52 rounded-2xl overflow-hidden bg-[#EBF3FC]">
                <ImageWithSkeleton
                  src={reel.thumbnail}
                  alt={reel.title}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  icon={<Film className="w-5 h-5 text-[#4E458E]" />}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/75 via-[#18203B]/20 to-transparent pointer-events-none" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                  <span className="font-semibold drop-shadow-xs">
                    {reel.badge || 'Showcase'}
                  </span>
                  <span className="bg-[#18203B]/70 text-white px-2 py-0.5 rounded-md font-mono tabular-nums font-bold">
                    {reel.duration}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewReel(reel)}
                  className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-[#18203B]/35 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-full bg-white text-[#18203B] flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
                    <Play className="w-4 h-4 ml-0.5 fill-current" />
                  </div>
                </button>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                  <span className="flex items-center gap-1 font-bold tabular-nums">
                    <Flame className="w-3.5 h-3.5 text-[#F7B89B]" />
                    {reel.viewsCount}
                  </span>
                  <span className="font-mono text-[#FCE4D8] font-semibold">{reel.category || 'Reel'}</span>
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-bold text-[#18203B] line-clamp-2 leading-snug">
                  {reel.title}
                </h4>
                {reel.description && (
                  <p className="text-xs text-[#566085] line-clamp-2 leading-relaxed">
                    {reel.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#5C6CA8]/14 flex items-center justify-between gap-2">
                <a
                  href={reel.videoUrl || configForm.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-effect-magnetic-outline text-xs px-3 py-1.5 font-semibold flex items-center gap-1 whitespace-nowrap"
                  title="Open video on TikTok"
                >
                  <span>TikTok</span>
                  <ExternalLink className="w-3 h-3 text-[#4E458E]" />
                </a>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditReelModal(reel)}
                    className="p-2 rounded-xl bg-[#EBF3FC] hover:bg-[#DCEBF9] text-[#2B5C8F] transition-colors cursor-pointer"
                    title="Edit Reel"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTargetReel(reel)}
                    className="p-2 rounded-xl bg-[#FCE4D8] hover:bg-[#FAD3BE] text-[#B55432] transition-colors cursor-pointer"
                    title="Delete Reel"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filteredReels.length === 0 && (
            <div className="col-span-full text-center py-12 p-6 rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/20 space-y-3">
              <Film className="w-8 h-8 text-[#4E458E] mx-auto" />
              <h4 className="font-bold text-[#18203B] text-sm">No video reels match your search</h4>
              <p className="text-xs text-[#566085]">Try clearing filters or click below to add a new reel.</p>
              <button
                type="button"
                onClick={openAddReelModal}
                className="tactile-pill-btn px-4 py-2 text-xs whitespace-nowrap"
              >
                Add New Reel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT REEL MODAL */}
      <AnimatePresence>
        {isAddEditModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md"
            onClick={() => setIsAddEditModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#F9FBFF] border border-[#5C6CA8]/25 rounded-3xl p-6 shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)] text-[#18203B] space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#5C6CA8]/14 pb-3">
                <div className="flex items-center gap-2">
                  <Film className="w-5 h-5 text-[#4E458E]" />
                  <h3 className="text-lg font-extrabold font-['Syne'] tracking-[-0.02em] text-[#18203B]">
                    {editingReel ? 'Edit TikTok Video Reel' : 'Add New TikTok Video Reel'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddEditModalOpen(false)}
                  className="p-1.5 rounded-lg bg-white hover:bg-[#EBF3FC] text-[#566085] hover:text-[#18203B] cursor-pointer border border-[#5C6CA8]/18"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveReel} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-[#566085]">Video Title *</label>
                  <input
                    type="text"
                    required
                    value={reelForm.title || ''}
                    onChange={(e) => setReelForm({ ...reelForm, title: e.target.value })}
                    placeholder="e.g. Kwanjula Mega Canopy Rigging Masaka"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs font-semibold focus:outline-none focus:border-[#4E458E]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-[#566085]">Category</label>
                    <select
                      value={reelForm.category || 'Dome Tents'}
                      onChange={(e) => setReelForm({ ...reelForm, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E]"
                    >
                      <option value="Dome Tents">Dome Tents</option>
                      <option value="Sound System">Sound System</option>
                      <option value="Lighting & FX">Lighting &amp; FX</option>
                      <option value="Bridal Decor">Bridal Decor</option>
                      <option value="LED Video Walls">LED Video Walls</option>
                      <option value="Live Kwanjula">Live Kwanjula</option>
                      <option value="Corporate Events">Corporate Events</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#566085]">Badge Label</label>
                    <input
                      type="text"
                      value={reelForm.badge || ''}
                      onChange={(e) => setReelForm({ ...reelForm, badge: e.target.value })}
                      placeholder="e.g. Uganda Rigging"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#566085]">Cover Thumbnail Image URL</label>
                  <input
                    type="text"
                    value={reelForm.thumbnail || ''}
                    onChange={(e) => setReelForm({ ...reelForm, thumbnail: e.target.value })}
                    placeholder="Image URL or local asset"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E] font-mono"
                  />
                  {reelForm.thumbnail && (
                    <div className="h-28 rounded-xl overflow-hidden border border-[#5C6CA8]/18 mt-1 bg-[#EBF3FC]">
                      <img
                        src={reelForm.thumbnail}
                        alt="Reel cover preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#566085]">TikTok Direct Clip URL</label>
                  <input
                    type="url"
                    value={reelForm.videoUrl || ''}
                    onChange={(e) => setReelForm({ ...reelForm, videoUrl: e.target.value })}
                    placeholder="https://www.tiktok.com/@sbleventsug/video/..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E] font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-[#566085]">Duration</label>
                    <input
                      type="text"
                      value={reelForm.duration || ''}
                      onChange={(e) => setReelForm({ ...reelForm, duration: e.target.value })}
                      placeholder="0:45"
                      className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E] font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#566085]">Views Counter</label>
                    <input
                      type="text"
                      value={reelForm.viewsCount || ''}
                      onChange={(e) => setReelForm({ ...reelForm, viewsCount: e.target.value })}
                      placeholder="18.5K"
                      className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E] font-mono"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="font-bold text-[#566085]">Likes Counter</label>
                    <input
                      type="text"
                      value={reelForm.likesCount || ''}
                      onChange={(e) => setReelForm({ ...reelForm, likesCount: e.target.value })}
                      placeholder="2.4K"
                      className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E] font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#566085]">Caption / Description</label>
                  <textarea
                    rows={2}
                    value={reelForm.description || ''}
                    onChange={(e) => setReelForm({ ...reelForm, description: e.target.value })}
                    placeholder="Short description of equipment deployed..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#5C6CA8]/14">
                  <button
                    type="button"
                    onClick={() => setIsAddEditModalOpen(false)}
                    className="btn-effect-magnetic-outline px-4 py-2 font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="tactile-pill-btn px-5 py-2 font-bold cursor-pointer whitespace-nowrap"
                  >
                    {editingReel ? 'Save Updates' : 'Add Reel'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE REEL CONFIRMATION MODAL (Hold-to-Delete Protected) */}
      <AnimatePresence>
        {deleteTargetReel && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md"
            onClick={() => setDeleteTargetReel(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#F9FBFF] border border-[#5C6CA8]/25 rounded-3xl p-6 shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)] text-[#18203B] space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FCE4D8] text-[#B55432] flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base font-['Syne']">Delete Video Reel?</h3>
                  <p className="text-xs text-[#566085]">This reel will be removed from the live homepage showcase.</p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F4F8FE] text-xs">
                <span className="font-bold text-[#18203B] block">{deleteTargetReel.title}</span>
                <span className="text-[#566085] font-mono tabular-nums">
                  {deleteTargetReel.category} · {deleteTargetReel.duration}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTargetReel(null)}
                  className="btn-effect-magnetic-outline px-4 py-2 font-semibold text-xs cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <HoldToDeleteButton
                  onConfirmDelete={handleDeleteReel}
                  holdDurationMs={1100}
                  idleLabel="Hold to Delete Reel"
                  holdingLabel="Deleting"
                  variant="danger"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QUICK PREVIEW MODAL */}
      <AnimatePresence>
        {previewReel && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md"
            onClick={() => setPreviewReel(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#F9FBFF] border border-[#5C6CA8]/25 rounded-3xl p-5 shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)] text-[#18203B] space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#5C6CA8]/14 pb-2.5">
                <span className="text-xs font-bold text-[#4E458E]">{previewReel.category}</span>
                <button
                  type="button"
                  onClick={() => setPreviewReel(null)}
                  className="p-1.5 rounded-lg bg-white hover:bg-[#EBF3FC] text-[#566085] hover:text-[#18203B] cursor-pointer border border-[#5C6CA8]/18"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative h-60 rounded-2xl overflow-hidden bg-[#EBF3FC]">
                <img
                  src={previewReel.thumbnail}
                  alt={previewReel.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/85 via-[#18203B]/25 to-transparent flex flex-col justify-end p-4 text-white">
                  <h4 className="font-extrabold text-sm">{previewReel.title}</h4>
                  <p className="text-xs text-white/85 mt-1">{previewReel.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewReel(null)}
                  className="btn-effect-magnetic-outline w-full py-2.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Close Preview
                </button>
                <a
                  href={previewReel.videoUrl || configForm.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tactile-pill-btn w-full py-2.5 text-xs flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>Open on TikTok</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
