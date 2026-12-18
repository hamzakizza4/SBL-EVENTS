import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Service } from '../types';
import {
  sblStageBlueTrussImg,
  sblMegaTentImg,
  intelligentLightingShowcaseImg,
  COMPANY_CONTACT_INFO,
} from '../data/mockData';
import { GeometricHeroBanner } from './GeometricHeroBanner';
import { ScrollReveal, StaggerContainer, StaggerItem } from './ScrollReveal';
import { ParallaxTiltCard } from './DepthParallaxLayers';
import {
  Layers,
  Calendar,
  Info,
  Zap,
  Tv,
  Volume2,
  Sparkle,
  Tent,
  Bath,
  Truck,
  X,
  Check,
  Image as ImageIcon,
  Video,
  ExternalLink,
  Play,
  MessageCircle,
  Pencil,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HoldToActionButton } from './HoldToActionButton';
import { HoldToDeleteButton } from './HoldToDeleteButton';
import { InstantQuoteBuilder } from './InstantQuoteBuilder';
import { openWebsiteTour } from './WebsiteTourGuide';
import { Calculator, Compass } from 'lucide-react';

export const ServicesView: React.FC = () => {
  const {
    services,
    openBookingModal,
    eventCategories,
    isAdminLoggedIn,
    openCardEditor,
    deleteService,
    showToast,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeServiceModal, setActiveServiceModal] = useState<Service | null>(null);
  const [activeMediaTab, setActiveMediaTab] = useState<'photos' | 'videos'>('photos');

  const categories = React.useMemo(() => {
    const base: { id: string; label: string; icon: React.ReactNode }[] = [
      { id: 'all', label: 'All Services', icon: <Layers className="w-3.5 h-3.5" /> },
      { id: 'tents', label: 'Mega Tents & Stages', icon: <Tent className="w-3.5 h-3.5" /> },
      { id: 'lighting', label: 'Intelligent Lighting', icon: <Zap className="w-3.5 h-3.5" /> },
      { id: 'screens', label: 'LED Video Screens', icon: <Tv className="w-3.5 h-3.5" /> },
      { id: 'sound-mc', label: 'Mobile Disco & Sound', icon: <Volume2 className="w-3.5 h-3.5" /> },
      { id: 'production', label: 'Decor & Planning', icon: <Sparkle className="w-3.5 h-3.5" /> },
      { id: 'restrooms', label: 'Mobile Restrooms', icon: <Bath className="w-3.5 h-3.5" /> },
      { id: 'b2b-lending', label: 'B2B Equipment Hire', icon: <Truck className="w-3.5 h-3.5" /> },
    ];

    if (eventCategories && eventCategories.length > 0) {
      eventCategories
        .filter((c) => c.active)
        .forEach((cat) => {
          if (!base.some((b) => b.id === cat.slug)) {
            base.push({
              id: cat.slug,
              label: cat.name,
              icon: <Sparkle className="w-3.5 h-3.5" />,
            });
          }
        });
    }

    return base;
  }, [eventCategories]);

  const filteredServices = services.filter((s) => {
    if (selectedCategory === 'all') return true;
    if (s.category === selectedCategory) return true;
    const matchCat = eventCategories?.find((c) => c.slug === selectedCategory);
    if (matchCat && matchCat.recommendedServices && matchCat.recommendedServices.length > 0) {
      return matchCat.recommendedServices.includes(s.id);
    }
    return false;
  });

  return (
    <div id="services-view" className="w-full overflow-x-clip pb-24 space-y-14 text-[#18203B]">
      <GeometricHeroBanner
        badgeText="Official Equipment Hire & Production Catalogue"
        badgeIcon={<Layers className="w-4 h-4" />}
        accentHeading="Equipment & Hire"
        primaryHeading="Production Services Catalogue"
        description="Explore our certified inventory of European clear-span marquees, heavy-duty stage trusses, P3.9 outdoor LED screens, digital line-array sound systems, and luxury VIP mobile restrooms."
        mainImage={sblStageBlueTrussImg}
        secondaryImage={sblMegaTentImg}
        tertiaryImage={intelligentLightingShowcaseImg}
        bgPatternImage={sblStageBlueTrussImg}
        primaryCta={{
          label: 'Book Equipment Package',
          onClick: () => openBookingModal(),
          icon: <Calendar className="w-4 h-4" />,
        }}
        secondaryCta={{
          label: 'WhatsApp Equipment Inquiry',
          href: COMPANY_CONTACT_INFO.whatsappUrl,
          isExternal: true,
          variant: 'whatsapp',
          icon: <MessageCircle className="w-4 h-4" />,
        }}
        customSlot={
          <div id="services-category-filters" className="flex items-center gap-2 flex-wrap pt-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                data-tour-cat={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 border cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === cat.id
                    ? 'btn-effect-shimmer border-transparent'
                    : 'btn-effect-magnetic-outline bg-white/95 text-[#566085] hover:text-[#18203B]'
                }`}
              >
                {cat.icon}
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        }
        stats={[
          { value: '50–100kVA', label: 'Cummins Power' },
          { value: '1,500+ Pax', label: 'Clear-Span Marquees' },
          { value: 'P2.6 / P3.9', label: 'Daylight LED Walls' },
        ]}
      />

      <ScrollReveal className="max-w-5xl mx-auto px-4 sm:px-8 space-y-6" yOffset={30}>
        {/* Quick Jump Bar to Instant Quote Builder + Tour Guide */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#5C6CA8]/14">
          <p className="text-xs text-[#566085]">
            <span className="font-semibold text-[#18203B] tabular-nums">{filteredServices.length}</span>{' '}
            equipment &amp; production package{filteredServices.length === 1 ? '' : 's'} shown
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openWebsiteTour(3)}
              className="min-h-[40px] px-3.5 py-2 rounded-full bg-white border border-[#5C6CA8]/22 text-xs font-semibold text-[#18203B] hover:border-[#4E458E] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 text-[#4E458E]" />
              <span>Services &amp; Quote Guide</span>
            </button>
            <a
              href="#services-quote-builder-anchor"
              className="min-h-[40px] px-4 py-2 rounded-full bg-[#EFEAF9] border border-[#C3B4EE]/60 text-xs font-semibold text-[#4E458E] hover:bg-[#E4DCF9] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Build Instant UGX Quote</span>
            </a>
          </div>
        </div>

        {/* Responsive Shopping Grid */}
        {filteredServices.length > 0 ? (
          <div id="services-cards-grid">
          <StaggerContainer className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5" staggerDelay={0.07}>
            {filteredServices.map((srv, idx) => {
              const photoCount = (srv.galleryImages?.length || 0) + 1;
              const videoCount = srv.videos?.length || 0;

              return (
                <StaggerItem key={srv.id}>
                  <div id={idx === 0 ? 'services-first-card' : undefined} className="h-full">
                  <ParallaxTiltCard className="rounded-2xl overflow-hidden flex flex-col justify-between group h-full bg-white/95">
                    <div>
                      <div className="relative h-28 sm:h-36 overflow-hidden bg-[#EBF3FC]">
                        <img
                          src={srv.image}
                          alt={srv.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/45 via-transparent to-transparent" />

                        <div className="absolute bottom-2 left-2 text-[10px] font-mono tabular-nums text-white bg-[#18203B]/75 px-2 py-0.5 rounded-md inline-flex items-center gap-1.5 font-medium">
                          <span className="inline-flex items-center gap-1">
                            <ImageIcon className="w-2.5 h-2.5 text-[#9CC8EC]" />
                            {photoCount}
                          </span>
                          {videoCount > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <Video className="w-2.5 h-2.5 text-[#FCE4D8]" />
                              {videoCount}
                            </span>
                          )}
                        </div>

                        {isAdminLoggedIn && (
                          <div
                            className="absolute top-2 right-2 z-20 flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openCardEditor('service', srv);
                              }}
                              className="px-2 py-0.5 rounded-full bg-white/95 border border-[#5C6CA8]/20 text-[#18203B] text-[10px] font-medium flex items-center gap-1 cursor-pointer hover:border-[#4E458E] shadow-sm"
                              title="Edit Service Card (Admin)"
                            >
                              <Pencil className="w-2.5 h-2.5 text-[#4E458E]" />
                              <span>Edit</span>
                            </button>
                            <HoldToDeleteButton
                              compact
                              idleLabel="Hold Del"
                              holdingLabel="..."
                              title="Press and hold to permanently delete service (Admin)"
                              onConfirmDelete={() => {
                                deleteService(srv.id);
                                showToast('Service Deleted', `"${srv.title}" permanently removed site-wide.`, 'success');
                              }}
                            />
                          </div>
                        )}
                      </div>

                      <div className="p-3 sm:p-4 space-y-1.5">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#4E458E] font-semibold truncate">
                          {srv.category}
                          {srv.b2bAvailable ? ' · B2B' : ''}
                        </p>
                        <div>
                          <h3 className="font-syne text-xs sm:text-sm font-bold text-[#18203B] group-hover:text-[#4E458E] transition-colors leading-snug line-clamp-2">
                            {srv.title}
                          </h3>
                          <p className="text-[11px] text-[#566085] mt-0.5 line-clamp-1 leading-snug">
                            {srv.features[0] || srv.shortDesc}
                          </p>
                        </div>

                        <div className="pt-1 flex items-baseline gap-1.5">
                          <span className="font-mono tabular-nums text-xs sm:text-sm font-extrabold text-[#2B5C8F]">
                            {(srv.basePrice / 1000000).toFixed(1)}M UGX
                          </span>
                          <span className="text-[10px] text-[#566085]">base</span>
                        </div>
                      </div>
                    </div>

                    <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-0 flex items-center gap-1.5">
                      <HoldToActionButton
                        variant="reserve"
                        compact
                        label="Hold to Book"
                        holdingLabel="Opening..."
                        icon={<Calendar className="w-3 h-3 shrink-0" />}
                        onTrigger={() => openBookingModal({ serviceId: srv.id })}
                        className="flex-1"
                      />

                      <button
                        onClick={() => {
                          setActiveServiceModal(srv);
                          setActiveMediaTab('photos');
                        }}
                        className="btn-effect-glass-3d p-1.5 sm:p-2 rounded-full bg-white text-[#4E458E] cursor-pointer shrink-0"
                        title="View Photos & Videos"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </ParallaxTiltCard>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
          </div>
        ) : (
          <div className="text-center py-16 px-6 rounded-3xl bg-white/95 border border-[#5C6CA8]/18 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#EFEAF9] text-[#4E458E] mx-auto flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="font-syne text-lg font-bold text-[#18203B]">
                {services.length === 0 ? 'Production Catalogue Updating' : 'No Services in Selected Category'}
              </h3>
              <p className="text-xs text-[#566085] leading-relaxed">
                {services.length === 0
                  ? 'New rental equipment and services added by our team will appear live here. You can request a tailored quote right away.'
                  : 'Try switching back to All Services or request a custom equipment package directly.'}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {selectedCategory !== 'all' && (
                <button
                  onClick={() => setSelectedCategory('all')}
                  className="btn-effect-magnetic-outline px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Show All Services
                </button>
              )}
              <HoldToActionButton
                variant="reserve"
                size="sm"
                label="Hold for Custom Quote"
                holdingLabel="Opening..."
                icon={<Calendar className="w-3.5 h-3.5" />}
                onTrigger={() => openBookingModal()}
              />
            </div>
          </div>
        )}
      </ScrollReveal>

      {/* Instant Interactive Quote Builder */}
      <ScrollReveal id="services-quote-builder-anchor" className="max-w-5xl mx-auto px-4 sm:px-8" yOffset={24}>
        <InstantQuoteBuilder />
      </ScrollReveal>

      {/* SERVICE DETAILS MODAL */}
      <AnimatePresence>
        {activeServiceModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveServiceModal(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="max-w-2xl w-full rounded-3xl overflow-hidden border border-[#5C6CA8]/20 bg-white text-[#18203B] shadow-2xl my-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-64 w-full bg-[#EBF3FC]">
                <img
                  src={activeServiceModal.image}
                  alt={activeServiceModal.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                <button
                  onClick={() => setActiveServiceModal(null)}
                  className="btn-effect-glass-3d absolute top-4 right-4 p-2 rounded-full bg-white/95 text-[#18203B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#5C6CA8]/15">
                  <div>
                    <h2 className="font-syne text-xl font-bold text-[#18203B]">{activeServiceModal.title}</h2>
                    <p className="text-xs text-[#4E458E] font-semibold mt-0.5">{activeServiceModal.tagline}</p>
                  </div>

                  <div className="flex items-center gap-1 bg-[#EDF3FC] p-1 rounded-full border border-[#5C6CA8]/18 self-start sm:self-auto">
                    <button
                      onClick={() => setActiveMediaTab('photos')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                        activeMediaTab === 'photos'
                          ? 'bg-[#4E458E] text-white shadow-xs'
                          : 'text-[#566085] hover:text-[#18203B]'
                      }`}
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>Photos</span>
                    </button>
                    <button
                      onClick={() => setActiveMediaTab('videos')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                        activeMediaTab === 'videos'
                          ? 'bg-[#4E458E] text-white shadow-xs'
                          : 'text-[#566085] hover:text-[#18203B]'
                      }`}
                    >
                      <Video className="w-3 h-3" />
                      <span>Videos ({(activeServiceModal.videos || []).length})</span>
                    </button>
                  </div>
                </div>

                {activeMediaTab === 'photos' && (
                  <div className="space-y-4">
                    <p className="text-xs sm:text-sm text-[#566085] leading-relaxed">
                      {activeServiceModal.fullDesc || activeServiceModal.shortDesc}
                    </p>

                    {activeServiceModal.galleryImages && activeServiceModal.galleryImages.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[11px] uppercase tracking-[0.16em] text-[#566085] font-semibold">Gallery Stills</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {[
                            activeServiceModal.image,
                            ...activeServiceModal.galleryImages.filter((img) => img !== activeServiceModal.image),
                          ].map((imgUrl, idx) => (
                            <img
                              key={idx}
                              src={imgUrl}
                              alt="Service photo"
                              referrerPolicy="no-referrer"
                              className="w-full h-16 rounded-xl object-cover border border-[#5C6CA8]/18"
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeMediaTab === 'videos' && (
                  <div className="space-y-3">
                    {!activeServiceModal.videos || activeServiceModal.videos.length === 0 ? (
                      <div className="p-6 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/18 text-center text-xs text-[#566085] space-y-1">
                        <Video className="w-6 h-6 mx-auto opacity-60 text-[#4E458E]" />
                        <p>No video clips linked for this equipment yet.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeServiceModal.videos.map((vid) => (
                          <a
                            key={vid.id}
                            href={vid.url}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-[#F4F8FE] p-3.5 rounded-2xl border border-[#5C6CA8]/18 hover:border-[#4E458E]/50 flex items-center justify-between gap-2 transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-full bg-[#4E458E] text-white flex items-center justify-center shrink-0">
                                <Play className="w-3.5 h-3.5 fill-current" />
                              </div>
                              <div className="truncate">
                                <p className="text-xs font-semibold text-[#18203B] truncate">{vid.title}</p>
                                <span className="text-[10px] text-[#566085] uppercase font-mono">
                                  {vid.platform || 'Watch Video'}
                                </span>
                              </div>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 text-[#566085] shrink-0" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2 pt-3 border-t border-[#5C6CA8]/15">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#566085] font-semibold block">
                    Specifications
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {activeServiceModal.features.map((feat, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 bg-[#F4F8FE] border border-[#5C6CA8]/15 p-2.5 rounded-xl text-[#18203B]"
                      >
                        <Check className="w-3.5 h-3.5 text-[#2B5C8F] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  {isAdminLoggedIn && (
                    <HoldToDeleteButton
                      idleLabel="Hold to Delete Service"
                      holdingLabel="Deleting..."
                      title="Press and hold to permanently delete this service from site and database"
                      onConfirmDelete={() => {
                        const title = activeServiceModal.title;
                        deleteService(activeServiceModal.id);
                        setActiveServiceModal(null);
                        showToast('Service Deleted', `"${title}" permanently removed site-wide.`, 'success');
                      }}
                    />
                  )}
                  <HoldToActionButton
                    variant="reserve"
                    size="md"
                    fullWidth
                    label="Hold to Reserve This Service"
                    holdingLabel="Reserving..."
                    icon={<Calendar className="w-4 h-4" />}
                    onTrigger={() => {
                      const srvId = activeServiceModal.id;
                      setActiveServiceModal(null);
                      openBookingModal({ serviceId: srvId });
                    }}
                    className="flex-1"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
