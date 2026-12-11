import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAdminContentSync } from '../context/AdminContentSyncContext';
import {
  COMPANY_CONTACT_INFO,
  galleryShowcaseBannerBgImg,
  sblStageBlueTrussImg,
  sblLedScreenImg,
} from '../data/mockData';
import { GalleryItem, VideoReel } from '../types';
import { GeometricHeroBanner } from './GeometricHeroBanner';
import { ScrollReveal, StaggerContainer, StaggerItem } from './ScrollReveal';
import { ParallaxTiltCard } from './DepthParallaxLayers';
import {
  MapPin,
  Calendar,
  Users,
  X,
  ArrowRight,
  Camera,
  Play,
  Film,
  Phone,
  MessageCircle,
  ExternalLink,
  Flame,
  Search,
  ChevronLeft,
  Pencil,
  Volume2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HoldToActionButton } from './HoldToActionButton';
import { SplitConfirmButton } from './SplitConfirmButton';

export const GalleryView: React.FC = () => {
  const {
    galleryItems,
    openBookingModal,
    isAdminLoggedIn,
    openCardEditor,
    deleteGalleryItem,
    showToast,
  } = useApp();
  const { videoReels, deleteVideoReel } = useAdminContentSync();
  const allReels = videoReels || [];

  const [mainViewMode, setMainViewMode] = useState<'photos' | 'videos'>('photos');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<GalleryItem | null>(null);
  const [selectedVideoReel, setSelectedVideoReel] = useState<VideoReel | null>(null);

  const photoFilters = [
    { id: 'all', label: 'All Events Done' },
    { id: 'weddings', label: 'Weddings & Kwanjula' },
    { id: 'tents', label: 'Mega Tents & AC Marquees' },
    { id: 'corporate', label: 'Corporate Galas & Expos' },
    { id: 'concerts', label: 'Concerts, Stages & Sound' },
  ];

  const filteredItems = galleryItems.filter((item) => {
    if (activeFilter !== 'all' && item.category !== activeFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.badge?.toLowerCase().includes(q) ||
      item.clientName?.toLowerCase().includes(q) ||
      item.attendees?.toLowerCase().includes(q)
    );
  });

  const filteredVideos = allReels.filter((reel) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      reel.title.toLowerCase().includes(q) ||
      reel.description.toLowerCase().includes(q) ||
      reel.category.toLowerCase().includes(q) ||
      reel.tiktokHandle.toLowerCase().includes(q)
    );
  });

  return (
    <div id="gallery-view" className="w-full overflow-x-clip pb-28 space-y-16 sm:space-y-20 text-[#18203B]">
      {/* 1. HERO BANNER */}
      <GeometricHeroBanner
        badgeText="Real Production Portfolio & Live Video Reels"
        badgeIcon={<Camera className="w-4 h-4 text-[#4E458E]" />}
        accentHeading="EVENTS DONE &amp; DISPATCH"
        primaryHeading="PRODUCTION SHOWCASE"
        description="Explore verified structural mega marquees, royal Kwanjula & wedding staging, curved P2.6 LED video screens, concert lighting trusses, and mobile disco setups engineered across Masaka, Lwengo, and nationwide."
        mainImage={galleryShowcaseBannerBgImg}
        secondaryImage={sblStageBlueTrussImg}
        tertiaryImage={sblLedScreenImg}
        bgPatternImage={galleryShowcaseBannerBgImg}
        primaryCta={{
          label: 'Book Equipment / Get Quote',
          onClick: () => openBookingModal(),
          icon: <Calendar className="w-4 h-4" />,
        }}
        secondaryCta={{
          label: 'Watch TikTok Reels',
          href: 'https://vm.tiktok.com/ZS9BfEAJpnj3Y-51DZa/',
          isExternal: true,
          variant: 'tiktok',
          icon: <Film className="w-4 h-4" />,
        }}
        customSlot={
          <div className="pt-2">
            <div className="inline-flex p-1.5 rounded-2xl bg-white/90 backdrop-blur-md border border-[#5C6CA8]/20 shadow-lg">
              <button
                id="gallery-photos-tab"
                onClick={() => setMainViewMode('photos')}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  mainViewMode === 'photos'
                    ? 'bg-gradient-to-r from-[#273668] to-[#4E458E] text-white shadow-md'
                    : 'text-[#566085] hover:text-[#18203B] hover:bg-[#EBF3FC]'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Photos ({galleryItems.length})</span>
              </button>

              <button
                id="gallery-videos-tab"
                onClick={() => setMainViewMode('videos')}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold transition-all relative cursor-pointer ${
                  mainViewMode === 'videos'
                    ? 'bg-gradient-to-r from-[#273668] to-[#4E458E] text-white shadow-md'
                    : 'text-[#566085] hover:text-[#18203B] hover:bg-[#EBF3FC]'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>TikTok Reels</span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-[#FCE4D8] text-[#B55432]">
                  HOT
                </span>
              </button>
            </div>
          </div>
        }
        stats={[
          { value: `${galleryItems.length}`, label: 'Portfolio Stills' },
          { value: `${allReels.length}`, label: 'TikTok Video Reels' },
          { value: '100%', label: 'Verified Real Gear' },
        ]}
      />

      {/* Main Container */}
      <ScrollReveal className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 space-y-10" yOffset={35}>
        {/* PHOTOS VIEW */}
        {mainViewMode === 'photos' && (
          <div className="space-y-8">
            {/* Search & Filter Controls */}
            <div className="p-5 sm:p-6 rounded-3xl bg-white/90 border border-[#5C6CA8]/18 shadow-[0_18px_45px_-22px_rgba(56,72,128,0.2)] space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4E458E] pointer-events-none" />
                  <input
                    id="gallery-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search showcase by event type, venue, city (Masaka, Kampala, Mbarara), tents, LED screens..."
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 text-[#18203B] placeholder-[#566085]/70 text-xs sm:text-sm focus:outline-none focus:border-[#4E458E] transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      title="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#566085] hover:text-[#18203B] p-1 rounded-full hover:bg-[#EFEAF9] transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-[#566085]">
                  <span className="bg-[#EFEAF9] px-3.5 py-2.5 rounded-xl border border-[#C3B4EE]/50 font-semibold text-[#4E458E]">
                    {filteredItems.length} {filteredItems.length === 1 ? 'event photo' : 'event photos'}
                  </span>
                  {(searchQuery || activeFilter !== 'all') && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setActiveFilter('all');
                      }}
                      className="text-xs text-[#C45E37] hover:text-[#18203B] underline font-semibold px-2 py-1 cursor-pointer"
                    >
                      Reset all
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#5C6CA8]/14">
                <span className="text-[11px] font-semibold text-[#566085] uppercase tracking-[0.14em] mr-2">
                  Categories:
                </span>
                {photoFilters.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setActiveFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                      activeFilter === f.id
                        ? 'btn-effect-shimmer'
                        : 'bg-[#EBF3FC]/65 text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B] hover:bg-[#EFEAF9]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}

                <div className="hidden lg:flex items-center gap-1.5 ml-auto text-[11px] text-[#566085]">
                  <span className="font-medium">Quick tags:</span>
                  {['Kwanjula', 'Mega Marquee', 'Masaka', 'Concert', 'AC Tent'].map((kw) => (
                    <button
                      key={kw}
                      onClick={() => setSearchQuery(kw)}
                      className="px-2.5 py-1 rounded-lg bg-[#FCE4D8]/60 hover:bg-[#FCE4D8] text-[#B55432] border border-[#F7B89B]/45 text-[10px] font-semibold transition-colors cursor-pointer"
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Gallery Grid (Compact 2-per-row Amazon/Jumia style) or Empty State */}
            {filteredItems.length > 0 ? (
              <StaggerContainer className="max-w-4xl mx-auto grid grid-cols-2 gap-3 sm:gap-4" staggerDelay={0.05}>
                {filteredItems.map((item) => (
                  <StaggerItem key={item.id}>
                    <ParallaxTiltCard
                      onClick={() => setSelectedGalleryItem(item)}
                      className="group relative rounded-2xl overflow-hidden cursor-pointer h-full bg-white/95 border border-[#5C6CA8]/18 hover:border-[#4E458E]/45 transition-all duration-300 shadow-[0_12px_30px_-18px_rgba(56,72,128,0.2)] flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-28 sm:h-36 overflow-hidden bg-[#EBF3FC]">
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/45 via-transparent to-transparent" />

                          {item.badge && (
                            <span className="absolute top-2 left-2 text-[9px] font-semibold px-2 py-0.5 rounded bg-[#FCE4D8]/95 text-[#B55432] shadow-sm">
                              {item.badge}
                            </span>
                          )}

                          {isAdminLoggedIn && (
                            <div
                              className="absolute top-2 right-2 z-30 flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openCardEditor('gallery', item);
                                }}
                                className="btn-effect-glass-3d px-2 py-0.5 text-[10px] flex items-center gap-1 cursor-pointer"
                                title="Edit Gallery Item (Admin)"
                              >
                                <Pencil className="w-2.5 h-2.5" />
                                <span>Edit</span>
                              </button>
                              <SplitConfirmButton
                                compact
                                intent="danger"
                                triggerLabel="Del"
                                cancelLabel="No"
                                confirmLabel="Yes"
                                title="Permanently delete gallery showcase item (Admin)"
                                onConfirm={() => {
                                  deleteGalleryItem(item.id);
                                  showToast('Gallery Item Deleted', `"${item.title}" permanently removed site-wide.`, 'success');
                                }}
                              />
                            </div>
                          )}
                        </div>

                        <div className="p-3 sm:p-3.5 space-y-1">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4E458E] truncate">
                            {item.category} · {item.attendees}
                          </p>
                          <h3 className="text-xs sm:text-sm font-bold tracking-[-0.01em] text-[#18203B] group-hover:text-[#4E458E] transition-colors line-clamp-2 leading-snug font-['Syne']">
                            {item.title}
                          </h3>
                          <p className="text-[11px] text-[#566085] flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-[#B55432] shrink-0" />
                            <span className="truncate">{item.location}</span>
                          </p>
                        </div>
                      </div>

                      <div className="px-3 pb-3 sm:px-3.5 sm:pb-3.5 pt-2 border-t border-[#5C6CA8]/12 flex items-center justify-between text-[11px]">
                        <span className="text-[#2B5C8F] group-hover:text-[#4E458E] inline-flex items-center gap-1 font-semibold transition-colors">
                          <span>Inspect</span>
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                        <span className="text-[10px] text-[#566085] font-mono tabular-nums truncate">
                          {item.date || 'Verified'}
                        </span>
                      </div>
                    </ParallaxTiltCard>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : (
              <div className="text-center py-20 px-4 rounded-3xl bg-white/90 border border-[#5C6CA8]/18 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#EBF3FC] border border-[#9CC8EC]/45 mx-auto flex items-center justify-center text-[#2B5C8F]">
                  {galleryItems.length === 0 ? <Camera className="w-6 h-6" /> : <Search className="w-6 h-6" />}
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="text-xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                    {galleryItems.length === 0
                      ? 'Event Showcase Portfolio Updating'
                      : `No gallery events matching "${searchQuery || activeFilter}"`}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#566085]">
                    {galleryItems.length === 0
                      ? 'New photos of our completed events and stage productions will appear live here once uploaded.'
                      : 'Try searching another keyword or reset your filters to view all showcase items.'}
                  </p>
                </div>
                {(searchQuery || activeFilter !== 'all') ? (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setActiveFilter('all');
                    }}
                    className="tactile-pill-btn px-6 py-2.5 text-xs cursor-pointer"
                  >
                    Clear Search &amp; View All Events
                  </button>
                ) : (
                  <HoldToActionButton
                    variant="reserve"
                    size="sm"
                    label="Hold to Book Event"
                    holdingLabel="Opening..."
                    icon={<Calendar className="w-3.5 h-3.5" />}
                    onTrigger={() => openBookingModal()}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* VIDEO REELS VIEW */}
        {mainViewMode === 'videos' && (
          <div className="space-y-8">
            <div className="bg-gradient-to-br from-[#F9FBFF] via-[#EFEAF9]/80 to-[#FCE4D8]/40 border border-[#5C6CA8]/20 rounded-3xl p-6 sm:p-10 text-[#18203B] shadow-[0_18px_48px_-22px_rgba(56,72,128,0.2)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-3">
                  <div className="inline-flex items-center gap-2 text-[#B55432] text-xs font-semibold uppercase tracking-[0.16em]">
                    <Flame className="w-3.5 h-3.5 text-[#C45E37]" />
                    <span>SBL Events Official Live Reels</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] font-['Syne'] text-[#18203B]">
                    Watch Live Rigging &amp; Venue Setups
                  </h2>
                  <p className="text-xs sm:text-sm text-[#566085] max-w-2xl leading-relaxed">
                    Hear our live commentary (&ldquo;Empologoma ya Bannamasaka&rdquo;), inspect our newly imported China Mega Tents, ducted AC cooling, and LED screen video walls in action.
                  </p>
                </div>

                <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-center">
                  <a
                    href={COMPANY_CONTACT_INFO.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tactile-pill-btn px-5 py-3 text-xs sm:text-sm justify-center inline-flex items-center gap-2"
                  >
                    <Film className="w-4 h-4" />
                    <span>Open TikTok @sblofficial92</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <HoldToActionButton
                    variant="whatsapp"
                    size="md"
                    fullWidth
                    label="Hold for WhatsApp Video Inquiry"
                    holdingLabel="Opening WhatsApp..."
                    href={COMPANY_CONTACT_INFO.whatsappUrl}
                    external
                  />
                </div>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-white/90 border border-[#5C6CA8]/18 space-y-3.5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4E458E] pointer-events-none" />
                  <input
                    id="video-reels-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search video reels by title, keyword, TikTok tag, sound or marquee setup..."
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 text-[#18203B] placeholder-[#566085]/70 text-xs sm:text-sm focus:outline-none focus:border-[#4E458E] transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      title="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#566085] hover:text-[#18203B] p-1 rounded-full hover:bg-[#EFEAF9] transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 text-xs text-[#566085]">
                  <span className="bg-[#EFEAF9] px-3.5 py-2.5 rounded-xl border border-[#C3B4EE]/50 font-semibold text-[#4E458E]">
                    {filteredVideos.length} {filteredVideos.length === 1 ? 'reel' : 'reels'}
                  </span>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-[#C45E37] hover:text-[#18203B] underline font-semibold px-2 py-1 cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            {filteredVideos.length > 0 ? (
              <StaggerContainer className="max-w-4xl mx-auto grid grid-cols-2 gap-3 sm:gap-4" staggerDelay={0.05}>
                {filteredVideos.map((reel) => (
                  <StaggerItem key={reel.id}>
                    <ParallaxTiltCard
                      onClick={() => setSelectedVideoReel(reel)}
                      className="group relative border border-[#5C6CA8]/18 hover:border-[#4E458E]/45 rounded-2xl overflow-hidden cursor-pointer bg-white/95 transition-all duration-300 flex flex-col justify-between h-full shadow-[0_12px_30px_-18px_rgba(56,72,128,0.2)]"
                    >
                      <div className="relative h-28 sm:h-36 overflow-hidden bg-[#EBF3FC]">
                        <img
                          src={reel.thumbnail}
                          alt={reel.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/60 via-transparent to-transparent" />

                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 backdrop-blur-md border border-[#C3B4EE] flex items-center justify-center group-hover:scale-110 group-hover:bg-[#4E458E] text-[#4E458E] group-hover:text-white transition-all shadow-md">
                            <Play className="w-4 h-4 ml-0.5 fill-current" />
                          </div>
                        </div>

                        <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                          <span className="bg-white/90 px-2 py-0.5 rounded text-[9px] font-semibold text-[#4E458E] truncate">
                            {reel.badge}
                          </span>

                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                            {isAdminLoggedIn && (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openCardEditor('reel', reel);
                                  }}
                                  className="btn-effect-glass-3d px-2 py-0.5 text-[10px] flex items-center gap-1 cursor-pointer"
                                  title="Edit Reel (Admin)"
                                >
                                  <Pencil className="w-2.5 h-2.5" />
                                  <span>Edit</span>
                                </button>
                                <SplitConfirmButton
                                  compact
                                  intent="danger"
                                  triggerLabel="Del"
                                  cancelLabel="No"
                                  confirmLabel="Yes"
                                  title="Permanently delete video reel (Admin)"
                                  onConfirm={async () => {
                                    await deleteVideoReel(reel.id);
                                    showToast('Video Reel Deleted', `"${reel.title}" permanently removed site-wide.`, 'success');
                                  }}
                                />
                              </>
                            )}
                            <span className="bg-[#18203B]/80 px-1.5 py-0.5 rounded text-[9px] font-mono tabular-nums text-white">
                              {reel.duration}
                            </span>
                          </div>
                        </div>

                        <div className="absolute bottom-1.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] text-white">
                          <span className="font-medium truncate">{reel.viewsCount}</span>
                        </div>
                      </div>

                      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2">
                        <div className="space-y-1">
                          <h3 className="font-bold text-xs sm:text-sm leading-snug text-[#18203B] group-hover:text-[#4E458E] transition-colors line-clamp-2 font-['Syne'] tracking-[-0.01em]">
                            {reel.title}
                          </h3>
                          <p className="text-[11px] text-[#566085] line-clamp-1 leading-snug">
                            {reel.description}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-[#5C6CA8]/12 flex items-center justify-between text-[11px]">
                          <span className="text-[#2B5C8F] font-semibold truncate">{reel.tiktokHandle}</span>
                          <span className="text-[#B55432] group-hover:text-[#4E458E] font-semibold flex items-center gap-1 shrink-0">
                            <span>Play</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </ParallaxTiltCard>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : (
              <div className="text-center py-20 px-4 rounded-3xl bg-white/90 border border-[#5C6CA8]/18 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#EFEAF9] border border-[#C3B4EE]/45 mx-auto flex items-center justify-center text-[#4E458E]">
                  <Film className="w-6 h-6" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="text-xl font-bold text-[#18203B] font-['Syne']">
                    {allReels.length === 0
                      ? 'Video Reels Coming Soon'
                      : `No video reels matching "${searchQuery}"`}
                  </h3>
                  <p className="text-xs text-[#566085]">
                    {allReels.length === 0
                      ? 'Video reels uploaded by our team will appear live here, or watch us directly on TikTok.'
                      : 'Try searching another keyword or reset your search.'}
                  </p>
                </div>
                {searchQuery ? (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="btn-effect-shimmer px-6 py-2.5 text-xs cursor-pointer"
                  >
                    Clear Search &amp; View All Reels
                  </button>
                ) : (
                  <a
                    href={COMPANY_CONTACT_INFO.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-effect-shimmer px-6 py-2.5 text-xs inline-flex items-center gap-1.5"
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>Open @sblofficial92</span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </ScrollReveal>

      {/* MODAL: PHOTO GALLERY ITEM DETAILS */}
      <AnimatePresence>
        {selectedGalleryItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md overflow-y-auto"
            onClick={() => setSelectedGalleryItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full rounded-3xl overflow-hidden border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-2xl my-8"
            >
              <div className="relative h-72 sm:h-96 w-full bg-[#EBF3FC]">
                <img
                  src={selectedGalleryItem.image}
                  alt={selectedGalleryItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/65 via-transparent to-[#18203B]/20" />
                <button
                  type="button"
                  onClick={() => setSelectedGalleryItem(null)}
                  className="btn-effect-magnetic-outline absolute top-4 left-4 px-3.5 py-1.5 flex items-center gap-1.5 text-xs font-semibold shadow-lg cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  onClick={() => setSelectedGalleryItem(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-[#18203B] hover:bg-[#FCE4D8] hover:text-[#B55432] transition-colors border border-[#5C6CA8]/20 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-[#4E458E] font-semibold uppercase tracking-[0.14em] mb-1.5">
                    <span>{selectedGalleryItem.category}</span>
                    <span className="text-[#566085]">•</span>
                    <span className="text-[#566085]">{selectedGalleryItem.date}</span>
                    {selectedGalleryItem.badge && (
                      <>
                        <span className="text-[#566085]">•</span>
                        <span className="text-[#B55432]">{selectedGalleryItem.badge}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em]">
                    {selectedGalleryItem.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#566085] mt-2">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#2B5C8F]" />
                      {selectedGalleryItem.location} ({selectedGalleryItem.attendees})
                    </span>
                    {selectedGalleryItem.clientName && (
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#4E458E]" />
                        Client: <strong className="text-[#18203B]">{selectedGalleryItem.clientName}</strong>
                      </span>
                    )}
                    {selectedGalleryItem.postedBy && (
                      <span className="text-[#566085] text-[11px]">
                        Posted by Admin: {selectedGalleryItem.postedBy}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#566085] leading-relaxed">
                  {selectedGalleryItem.description}
                </p>

                {selectedGalleryItem.videoUrl && (
                  <div className="p-4 rounded-2xl bg-[#EFEAF9]/70 border border-[#C3B4EE]/45 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 text-[#18203B]">
                      <Play className="w-4 h-4 text-[#4E458E] fill-[#4E458E]" />
                      <span className="font-medium">Event Video &amp; Reel Clip available for this setup</span>
                    </div>
                    <a
                      href={selectedGalleryItem.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-effect-shimmer px-4 py-1.5 text-[11px] whitespace-nowrap inline-flex items-center gap-1.5"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>Watch Video</span>
                    </a>
                  </div>
                )}

                {selectedGalleryItem.photos && selectedGalleryItem.photos.length > 0 && (
                  <div className="space-y-2.5 pt-3 border-t border-[#5C6CA8]/14">
                    <span className="text-[11px] font-semibold text-[#4E458E] uppercase tracking-[0.14em] block">
                      Event Photo Gallery ({selectedGalleryItem.photos.length + 1} Shots):
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="h-28 rounded-xl overflow-hidden border border-[#5C6CA8]/20">
                        <img
                          src={selectedGalleryItem.image}
                          alt="Cover"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {selectedGalleryItem.photos.map((photo, pIdx) => (
                        <div key={pIdx} className="h-28 rounded-xl overflow-hidden border border-[#5C6CA8]/18">
                          <img
                            src={photo}
                            alt={`Shot ${pIdx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5 pt-3 border-t border-[#5C6CA8]/14">
                  <span className="text-[11px] font-semibold text-[#2B5C8F] uppercase tracking-[0.14em] block">
                    Equipment &amp; Production Deployed:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedGalleryItem.servicesProvided.map((srv, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-lg bg-[#EBF3FC] text-[#18203B] text-xs border border-[#9CC8EC]/50 font-medium"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#5C6CA8]/16 flex flex-col sm:flex-row flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedGalleryItem(null)}
                    className="btn-effect-magnetic-outline w-full sm:w-auto px-5 py-3 text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  {isAdminLoggedIn && (
                    <SplitConfirmButton
                      intent="danger"
                      triggerLabel="Delete Item"
                      cancelLabel="Keep"
                      confirmLabel="Delete Permanently"
                      title="Permanently delete this gallery showcase item"
                      onConfirm={() => {
                        const title = selectedGalleryItem.title;
                        deleteGalleryItem(selectedGalleryItem.id);
                        setSelectedGalleryItem(null);
                        showToast('Gallery Item Deleted', `"${title}" permanently removed site-wide.`, 'success');
                      }}
                    />
                  )}

                  <HoldToActionButton
                    variant="reserve"
                    size="md"
                    label="Hold to Request Setup"
                    holdingLabel="Reserving..."
                    onTrigger={() => {
                      const itemTitle = selectedGalleryItem.title;
                      setSelectedGalleryItem(null);
                      openBookingModal({ packageType: itemTitle });
                    }}
                    className="w-full sm:flex-1"
                  />

                  <HoldToActionButton
                    variant="whatsapp"
                    size="md"
                    label="Hold for WhatsApp"
                    holdingLabel="Opening WhatsApp..."
                    href={`https://wa.me/256752420911?text=Hello%20SBL%20Events,%20I%20saw%20the%20${encodeURIComponent(selectedGalleryItem.title)}%20in%20your%20portfolio%20and%20would%20like%20a%20quotation.`}
                    external
                    className="w-full sm:w-auto"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: VIDEO REEL PLAYER & SPECS */}
      <AnimatePresence>
        {selectedVideoReel && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md overflow-y-auto"
            onClick={() => setSelectedVideoReel(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full rounded-3xl overflow-hidden border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-2xl my-8"
            >
              <div className="relative h-72 sm:h-80 w-full bg-[#EBF3FC]">
                <img
                  src={selectedVideoReel.thumbnail}
                  alt={selectedVideoReel.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/75 via-[#18203B]/20 to-[#18203B]/35" />

                <button
                  type="button"
                  onClick={() => setSelectedVideoReel(null)}
                  className="btn-effect-magnetic-outline absolute top-4 left-4 px-3.5 py-1.5 flex items-center gap-1.5 text-xs font-semibold shadow-lg cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  onClick={() => setSelectedVideoReel(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-[#18203B] hover:bg-[#FCE4D8] hover:text-[#B55432] transition-colors border border-[#5C6CA8]/20 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                  <a
                    href={selectedVideoReel.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-16 h-16 rounded-full bg-[#FCE4D8] hover:bg-white text-[#18203B] flex items-center justify-center shadow-2xl transition-all hover:scale-110 mb-3 cursor-pointer border border-[#F7B89B]"
                  >
                    <Play className="w-7 h-7 ml-1 fill-current" />
                  </a>
                  <span className="bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#18203B] border border-[#C3B4EE]/50 shadow-sm">
                    Watch Full HD Clip on TikTok {selectedVideoReel.tiktokHandle}
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-[#4E458E] font-semibold uppercase tracking-[0.14em] mb-1.5">
                    <span>{selectedVideoReel.badge}</span>
                    <span className="text-[#566085]">•</span>
                    <span className="text-[#566085]">{selectedVideoReel.location}</span>
                    <span className="text-[#566085]">•</span>
                    <span className="text-[#566085]">{selectedVideoReel.viewsCount}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em]">
                    {selectedVideoReel.title}
                  </h2>
                  <p className="text-xs text-[#566085] flex items-center gap-2 mt-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#2B5C8F]" />
                    <span>Booking Hotline: {selectedVideoReel.hotline}</span>
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-[#566085] leading-relaxed">
                  {selectedVideoReel.description}
                </p>

                {selectedVideoReel.audioTranscriptNotes && (
                  <div className="p-4 rounded-2xl bg-[#EFEAF9]/75 border border-[#C3B4EE]/45 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4E458E]">
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Original Audio / Setup Commentary:</span>
                    </div>
                    <p className="text-xs text-[#566085] italic">
                      {selectedVideoReel.audioTranscriptNotes}
                    </p>
                  </div>
                )}

                <div className="space-y-2.5 pt-2 border-t border-[#5C6CA8]/14">
                  <span className="text-[11px] font-semibold text-[#2B5C8F] uppercase tracking-[0.14em] block">
                    Featured Rigging &amp; Equipment:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedVideoReel.equipmentHighlights.map((eq, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-lg bg-[#EBF3FC] text-[#18203B] text-xs border border-[#9CC8EC]/50 font-medium"
                      >
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#5C6CA8]/16 flex flex-col sm:flex-row flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedVideoReel(null)}
                    className="btn-effect-magnetic-outline w-full sm:w-auto px-5 py-3 text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  {isAdminLoggedIn && (
                    <SplitConfirmButton
                      intent="danger"
                      triggerLabel="Delete Reel"
                      cancelLabel="Keep"
                      confirmLabel="Delete Permanently"
                      title="Permanently delete this video reel"
                      onConfirm={async () => {
                        const title = selectedVideoReel.title;
                        await deleteVideoReel(selectedVideoReel.id);
                        setSelectedVideoReel(null);
                        showToast('Video Reel Deleted', `"${title}" permanently removed site-wide.`, 'success');
                      }}
                    />
                  )}

                  <HoldToActionButton
                    variant="reserve"
                    size="md"
                    label="Hold to Book Setup"
                    holdingLabel="Reserving..."
                    onTrigger={() => {
                      const reelTitle = selectedVideoReel.title;
                      setSelectedVideoReel(null);
                      openBookingModal({ packageType: reelTitle });
                    }}
                    className="w-full sm:flex-1"
                  />

                  <a
                    href={selectedVideoReel.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-effect-shimmer w-full sm:w-auto px-5 py-3 text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Film className="w-4 h-4" />
                    <span>TikTok</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
