import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAdminContentSync } from '../context/AdminContentSyncContext';
import {
  COMPANY_CONTACT_INFO,
  sblStageBlueTrussImg,
  sblAboutGardenLightsImg,
} from '../data/mockData';
import { ReviewAvatar } from './ReviewAvatar';
import { ScrollReveal, StaggerContainer, StaggerItem } from './ScrollReveal';
import { DepthParallaxSection, DepthLayer, ParallaxTiltCard } from './DepthParallaxLayers';
import { openWebsiteTour } from './WebsiteTourGuide';
import {
  Calendar,
  ArrowRight,
  Layers,
  Star,
  ChevronRight,
  Phone,
  MessageCircle,
  Film,
  Pencil,
  Box,
  Calculator,
  Search,
  Compass,
} from 'lucide-react';
import { motion, useReducedMotion, animate } from 'motion/react';
import { HoldToActionButton } from './HoldToActionButton';
import { HoldToDeleteButton } from './HoldToDeleteButton';

const Luxury3DFocalShowcase = lazy(() =>
  import('./Luxury3DFocalShowcase').then((m) => ({ default: m.Luxury3DFocalShowcase }))
);

const Hero3DFallback: React.FC = () => (
  <div className="relative rounded-[32px] overflow-hidden min-w-0 border border-[#7D8CE0]/28 bg-gradient-to-br from-[#0B1024] via-[#151D3D] to-[#231942] shadow-[0_34px_88px_-22px_rgba(24,32,59,0.52)]">
    <div className="px-5 sm:px-6 pt-5 flex items-center justify-between">
      <p className="text-[11px] uppercase tracking-[0.2em] text-[#7DE2FF] font-semibold">
        20m Clear-Span Pavilion · Live Neon 3D
      </p>
    </div>
    <div className="w-full h-[380px] sm:h-[440px] lg:h-[480px] flex flex-col items-center justify-center gap-3 text-center px-6">
      <div className="w-10 h-10 rounded-full border-2 border-[#7DE2FF]/35 border-t-[#7DE2FF] animate-spin" />
      <p className="text-xs font-medium text-[#D6DCFF]">Preparing 3D Neon Pavilion...</p>
    </div>
  </div>
);

const AnimatedCounter: React.FC<{ target: number; suffix?: string }> = ({ target, suffix = '' }) => {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(target);
      return;
    }
    const controls = animate(0, target, {
      duration: 1.25,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [target, prefersReduced]);

  return (
    <span className="tabular-nums">
      {display.toLocaleString()}
      {suffix}
    </span>
  );
};

export const HomeView: React.FC = () => {
  const {
    testimonials,
    services,
    galleryItems,
    setCurrentPage,
    openBookingModal,
    isAdminLoggedIn,
    openCardEditor,
    deleteService,
    deleteTestimonial,
    showToast,
  } = useApp();

  const { videoReels } = useAdminContentSync();
  const prefersReduced = useReducedMotion();

  const featuredTestimonials = testimonials
    .filter((test) => test.approved && (test.featured || test.rating >= 4))
    .slice(0, 2);

  const heroHeadlineWords = ['We', 'Design', 'Your', 'Dream', 'Stage', '&', 'Pavilion'];

  return (
    <div id="home-view" className="w-full pb-24 space-y-20 sm:space-y-28 overflow-x-clip">
      {/* 1. KINETIC PARALLAX HERO & 3D PAVILION SHOWCASE */}
      <DepthParallaxSection className="relative pt-28 sm:pt-36 pb-10 sm:pb-16 overflow-hidden">
        {/* Background Depth Plane + Floating Pastel Ambient Orbs */}
        <DepthLayer
          depth={-0.28}
          pointerFactor={-0.38}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <img
            src={sblStageBlueTrussImg}
            alt="SBL Stage Production Backdrop"
            className="w-full h-full object-cover object-center opacity-30 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#EBF3FC]/95 via-[#EFEAF9]/84 to-[#FCE4D8]/70" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#EBF3FC]/65 via-transparent to-[#EBF3FC]" />

          {!prefersReduced && (
            <>
              <motion.div
                animate={{
                  y: [0, -18, 0],
                  scale: [1, 1.06, 1],
                  opacity: [0.65, 0.88, 0.65],
                }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-24 left-[12%] w-[420px] max-w-[90vw] h-[360px] rounded-full"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(156, 200, 236, 0.36), transparent 72%)',
                }}
              />
              <motion.div
                animate={{
                  y: [0, 20, 0],
                  scale: [1, 1.08, 1],
                  opacity: [0.55, 0.82, 0.55],
                }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
                className="absolute top-[10%] right-[8%] w-[460px] max-w-[90vw] h-[380px] rounded-full"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(247, 184, 155, 0.32), rgba(195, 180, 238, 0.24) 48%, transparent 74%)',
                }}
              />
            </>
          )}
        </DepthLayer>

        {/* Slow Rotating Architectural Orbit Ring behind 3D Viewport */}
        {!prefersReduced && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 54, repeat: Infinity, ease: 'linear' }}
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute right-[7%] top-[16%] w-[460px] h-[460px] rounded-full border border-dashed border-[#5B48A3]/20 z-0"
          />
        )}

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Editorial Column with Staggered Kinetic Entrance */}
            <DepthLayer depth={0.07} pointerFactor={0.1} className="lg:col-span-6 space-y-7 min-w-0">
              <div className="space-y-4">
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-3"
                >
                  <span className="h-[2px] w-8 rounded-full bg-gradient-to-r from-[#22D3EE] via-[#4E458E] to-[#F4A684]" />
                  <p className="text-xs uppercase tracking-[0.22em] text-[#4E458E] font-semibold">
                    SBL Events Uganda · Masaka · Lwengo
                  </p>
                </motion.div>

                <h1 className="font-syne text-4xl sm:text-5xl lg:text-[62px] font-extrabold text-[#18203B] tracking-[-0.03em] leading-[1.04]">
                  {heroHeadlineWords.map((word, idx) => (
                    <motion.span
                      key={`${word}-${idx}`}
                      initial={prefersReduced ? false : { opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.52,
                        delay: prefersReduced ? 0 : 0.06 + idx * 0.055,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`inline-block mr-[0.26em] ${
                        word === 'Dream' || word === 'Stage'
                          ? 'bg-gradient-to-r from-[#273668] via-[#4E458E] to-[#B55432] bg-clip-text text-transparent'
                          : ''
                      }`}
                    >
                      {word}
                    </motion.span>
                  ))}
                </h1>

                <motion.p
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  className="text-sm sm:text-base text-[#404A6E] max-w-lg leading-relaxed font-medium"
                >
                  Clear-span European marquees, concert rigging trusses, curved LED walls, and concert audio engineered across Uganda.
                </motion.p>
              </div>

              {/* Primary Full-Page Booking + 3D Studio Actions */}
              <div id="hero-actions-bar" className="space-y-4">
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-wrap items-center gap-3.5 pt-1"
                >
                  <HoldToActionButton
                    id="hero-book-event-btn"
                    variant="reserve"
                    size="lg"
                    label="Hold to Book Event"
                    holdingLabel="Opening..."
                    icon={<Calendar className="w-4 h-4" />}
                    trailingIcon={<ArrowRight className="w-4 h-4" />}
                    onTrigger={() => openBookingModal()}
                  />

                  <motion.button
                    id="hero-explore-3d-btn"
                    whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                    onClick={() => {
                      setCurrentPage('stage-planner');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="btn-effect-glass-3d px-6 py-3.5 rounded-full bg-white text-[#18203B] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>3D Stage Studio</span>
                    <ChevronRight className="w-4 h-4 text-[#4E458E]" />
                  </motion.button>
                </motion.div>

                {/* Animated Key Metrics */}
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-3 gap-4 sm:gap-6 pt-6 border-t border-[#5C6CA8]/18 max-w-lg"
                >
                  <div className="min-w-0 pr-2 border-r border-[#5C6CA8]/14">
                    <span className="font-syne text-xl sm:text-3xl font-bold text-[#18203B] block">
                      <AnimatedCounter target={25000} suffix="+" />
                    </span>
                    <p className="text-[11px] sm:text-xs text-[#566085] mt-1 font-medium">m² Tent Fleet</p>
                  </div>
                  <div className="min-w-0 pr-2 border-r border-[#5C6CA8]/14">
                    <span className="font-syne text-xl sm:text-3xl font-bold text-[#4E458E] block">
                      <AnimatedCounter target={1500} suffix="+" />
                    </span>
                    <p className="text-[11px] sm:text-xs text-[#566085] mt-1 font-medium">Events Staged</p>
                  </div>
                  <div className="min-w-0">
                    <span className="font-syne text-xl sm:text-3xl font-bold text-[#B55432] block">
                      <AnimatedCounter target={100} suffix="kVA" />
                    </span>
                    <p className="text-[11px] sm:text-xs text-[#566085] mt-1 font-medium">Silent Power</p>
                  </div>
                </motion.div>

                {/* Compact Direct Contact & Self-Service Strip */}
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.42 }}
                  className="flex flex-wrap items-center gap-2.5 text-xs text-[#566085] font-medium"
                >
                  <HoldToActionButton
                    variant="call"
                    size="xs"
                    label="Hold to Call · +256 752 420 911"
                    holdingLabel="Dialing..."
                    href={`tel:${COMPANY_CONTACT_INFO.primaryPhone}`}
                  />
                  <HoldToActionButton
                    variant="whatsapp"
                    size="xs"
                    label="Hold for WhatsApp"
                    holdingLabel="Opening WhatsApp..."
                    href={COMPANY_CONTACT_INFO.whatsappUrl}
                    external
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage('services');
                      setTimeout(() => {
                        document.getElementById('services-quote-builder-anchor')?.scrollIntoView({ behavior: 'smooth' });
                      }, 220);
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-white/85 border border-[#5C6CA8]/20 text-[#4E458E] hover:text-[#18203B] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>Instant Quote</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage('lookup');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-white/85 border border-[#5C6CA8]/20 text-[#2B5C8F] hover:text-[#18203B] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Track Booking</span>
                  </button>
                  <button
                    id="hero-tour-guide-btn"
                    type="button"
                    onClick={() => openWebsiteTour(0)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#EFEAF9] border border-[#C3B4EE]/65 text-[#4E458E] hover:bg-[#E4DCF9] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Tour Guide</span>
                  </button>
                </motion.div>
              </div>
            </DepthLayer>

            {/* Right Column: Floating Glassmorphic 3D Focal Showcase */}
            <DepthLayer depth={-0.06} pointerFactor={0.28} className="lg:col-span-6 min-w-0">
              <div id="hero-3d-showcase-wrap" className="w-full min-w-0">
                <Suspense fallback={<Hero3DFallback />}>
                  <Luxury3DFocalShowcase />
                </Suspense>
              </div>
            </DepthLayer>
          </div>
        </div>
      </DepthParallaxSection>

      {/* 2. FEATURED EQUIPMENT FLEET (Compact 2-Card Rows) */}
      <DepthParallaxSection
        id="featured-equipment-fleet"
        className="max-w-[1320px] mx-auto px-5 sm:px-10 lg:px-14 space-y-8"
      >
        <ScrollReveal yOffset={24}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs uppercase tracking-[0.22em] text-[#2B5C8F] font-semibold">
                Equipment &amp; Services
              </p>
              <h2 className="font-syne text-2xl sm:text-4xl font-bold text-[#18203B] tracking-[-0.03em]">
                Signature Event Fleet
              </h2>
            </div>

            <button
              onClick={() => {
                setCurrentPage('services');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="btn-effect-magnetic-outline self-start md:self-auto px-5 py-2.5 rounded-full bg-white inline-flex items-center gap-2 text-xs font-semibold text-[#18203B] cursor-pointer whitespace-nowrap"
            >
              <span>Full Catalogue</span>
              <ArrowRight className="w-4 h-4 text-[#4E458E]" />
            </button>
          </div>
        </ScrollReveal>

        {services.length > 0 ? (
          <StaggerContainer className="max-w-4xl mx-auto grid grid-cols-1 min-[390px]:grid-cols-2 gap-3 sm:gap-4" staggerDelay={0.08}>
            {services.slice(0, 4).map((srv) => (
              <StaggerItem key={srv.id}>
                <ParallaxTiltCard className="rounded-2xl overflow-hidden flex flex-col justify-between h-full group bg-white/95">
                  <div>
                    <div className="relative h-28 sm:h-36 overflow-hidden bg-[#EBF3FC]">
                      <img
                        src={srv.image}
                        alt={srv.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/45 via-transparent to-transparent" />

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
                            className="px-2 py-0.5 rounded-full bg-white/95 border border-[#5C6CA8]/25 text-[#18203B] text-[10px] font-medium flex items-center gap-1 cursor-pointer hover:border-[#4E458E] shadow-sm"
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

                    <div className="p-3 sm:p-4 space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#4E458E] font-semibold truncate">
                        {srv.category}
                        {srv.b2bAvailable ? ' · B2B' : ''}
                      </p>
                      <h3 className="font-syne text-xs sm:text-sm font-bold text-[#18203B] group-hover:text-[#4E458E] transition-colors line-clamp-2 leading-snug">
                        {srv.title}
                      </h3>
                    </div>
                  </div>

                  <div className="px-3 pb-3 pt-2 sm:px-4 sm:pb-4 border-t border-[#5C6CA8]/12 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block text-[9px] uppercase tracking-[0.12em] text-[#566085] font-semibold">From</span>
                      <span className="font-mono tabular-nums text-xs sm:text-sm font-bold text-[#2B5C8F] whitespace-nowrap">
                        {((srv.basePrice || 0) / 1000000).toFixed(1)}M UGX
                      </span>
                    </div>
                    <HoldToActionButton
                      variant="reserve"
                      compact
                      label="Hold to Reserve"
                      holdingLabel="Opening..."
                      onTrigger={() => openBookingModal({ serviceId: srv.id })}
                    />
                  </div>
                </ParallaxTiltCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <ScrollReveal yOffset={20}>
            <div className="max-w-4xl mx-auto p-8 rounded-3xl border border-[#5C6CA8]/18 bg-white/90 text-center space-y-3">
              <p className="font-syne font-bold text-base text-[#18203B]">
                Equipment Packages Publishing Soon
              </p>
              <p className="text-xs text-[#566085] max-w-md mx-auto">
                Packages published by SBL Events appear here automatically. Reserve a custom setup directly on our full booking page.
              </p>
              <HoldToActionButton
                variant="reserve"
                size="sm"
                label="Hold to Open Booking"
                holdingLabel="Opening..."
                icon={<Calendar className="w-3.5 h-3.5" />}
                onTrigger={() => openBookingModal()}
              />
            </div>
          </ScrollReveal>
        )}
      </DepthParallaxSection>

      {/* 3. EXPLORE STUDIO & PORTFOLIO (Compact Animated 2-Card Hub + Optional Reviews) */}
      <ScrollReveal className="max-w-[1320px] mx-auto px-5 sm:px-10 lg:px-14 space-y-12" yOffset={26}>
        <StaggerContainer className="max-w-4xl mx-auto grid grid-cols-1 min-[390px]:grid-cols-2 gap-3 sm:gap-5" staggerDelay={0.1}>
          <StaggerItem>
            <ParallaxTiltCard
              onClick={() => {
                setCurrentPage('stage-planner');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="p-4 sm:p-6 rounded-2xl cursor-pointer group h-full bg-white/95 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <motion.div
                  whileHover={prefersReduced ? undefined : { rotate: 12, scale: 1.08 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  className="w-10 h-10 rounded-xl bg-[#EFEAF9] border border-[#C3B4EE]/55 flex items-center justify-center"
                >
                  <Box className="w-5 h-5 text-[#4E458E]" />
                </motion.div>
                <h3 className="font-syne font-bold text-sm sm:text-lg text-[#18203B] group-hover:text-[#4E458E] transition-colors">
                  Interactive 3D Studio
                </h3>
                <p className="text-[11px] sm:text-xs text-[#566085] leading-relaxed line-clamp-2">
                  Preview tent spans, stage trusses, finishes, and lighting moods in live 3D.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E458E]">
                <span>Launch Studio</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </ParallaxTiltCard>
          </StaggerItem>

          <StaggerItem>
            <ParallaxTiltCard
              onClick={() => {
                setCurrentPage('gallery');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="p-4 sm:p-6 rounded-2xl cursor-pointer group h-full bg-white/95 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <motion.div
                  whileHover={prefersReduced ? undefined : { rotate: -10, scale: 1.08 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  className="w-10 h-10 rounded-xl bg-[#FCE4D8] border border-[#F7B89B]/55 flex items-center justify-center"
                >
                  <Film className="w-5 h-5 text-[#B55432]" />
                </motion.div>
                <h3 className="font-syne font-bold text-sm sm:text-lg text-[#18203B] group-hover:text-[#B55432] transition-colors">
                  Production Showcase
                </h3>
                <p className="text-[11px] sm:text-xs text-[#566085] leading-relaxed line-clamp-2">
                  {galleryItems.length + (videoReels?.length || 0) > 0
                    ? `${galleryItems.length} photo builds and ${videoReels?.length || 0} live video reels.`
                    : 'Browse real event builds, lighting reels, and stage highlights.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B55432]">
                <span>View Portfolio</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </ParallaxTiltCard>
          </StaggerItem>
        </StaggerContainer>

        {featuredTestimonials.length > 0 && (
          <div className="max-w-4xl mx-auto space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.2em] text-[#4E458E] font-semibold">
                Verified Client Reviews
              </p>
              <button
                onClick={() => {
                  setCurrentPage('testimonials');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-xs font-semibold text-[#2B5C8F] hover:text-[#4E458E] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>All Reviews</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 min-[390px]:grid-cols-2 gap-3 sm:gap-4">
              {featuredTestimonials.map((test) => (
                <ParallaxTiltCard
                  key={test.id}
                  className="p-4 sm:p-5 rounded-2xl space-y-3 flex flex-col justify-between bg-white/95"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5">
                        {[...Array(test.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-[#F4A684] text-[#C45E37]" />
                        ))}
                      </div>
                      {isAdminLoggedIn && (
                        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => openCardEditor('testimonial', test)}
                            className="px-2 py-0.5 rounded-full bg-white border border-[#5C6CA8]/25 text-[#18203B] text-[10px] font-medium flex items-center gap-1 cursor-pointer hover:border-[#4E458E]"
                            title="Edit Review (Admin)"
                          >
                            <Pencil className="w-2.5 h-2.5 text-[#4E458E]" />
                            <span>Edit</span>
                          </button>
                          <HoldToDeleteButton
                            compact
                            idleLabel="Hold Del"
                            holdingLabel="..."
                            title="Press and hold to permanently delete review (Admin)"
                            onConfirmDelete={() => {
                              deleteTestimonial(test.id);
                              showToast('Review Deleted', `Testimonial by "${test.author}" permanently deleted.`, 'success');
                            }}
                          />
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-[#18203B]/90 leading-relaxed line-clamp-3">"{test.content}"</p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2.5 border-t border-[#5C6CA8]/15">
                    <ReviewAvatar
                      name={test.author}
                      avatarIcon={test.avatarIcon}
                      avatarBg={test.avatarBg}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-semibold text-[#18203B] truncate">{test.author}</h4>
                      <p className="text-[10px] text-[#566085] truncate">{test.companyOrEvent}</p>
                    </div>
                  </div>
                </ParallaxTiltCard>
              ))}
            </div>
          </div>
        )}
      </ScrollReveal>

      {/* 4. ABOUT SBL EVENTS (Open-Canvas Story Paragraphs, Zero Box Container) */}
      <DepthParallaxSection className="max-w-[1320px] mx-auto px-5 sm:px-10 lg:px-14 pt-4">
        <div className="max-w-5xl mx-auto pt-10 border-t border-[#5C6CA8]/18">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12 items-center">
            <DepthLayer depth={0.05} pointerFactor={0.08} className="md:col-span-7 space-y-5 min-w-0">
              <ScrollReveal yOffset={18} className="space-y-2.5">
                <p className="text-xs uppercase tracking-[0.22em] text-[#4E458E] font-semibold">
                  About SBL Events
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#18203B] tracking-[-0.025em] leading-[1.1]">
                  Crafted for Moments You Never Have to Worry About
                </h2>
                {!prefersReduced && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    className="h-[2px] w-20 origin-left rounded-full bg-gradient-to-r from-[#7EB3E6] via-[#8D7AD8] to-[#F4A684]"
                  />
                )}
              </ScrollReveal>

              <StaggerContainer className="space-y-3.5 text-sm sm:text-[15.5px] text-[#3B4468] leading-[1.75]" staggerDelay={0.09}>
                <StaggerItem>
                  <p>
                    Born in Masaka and Lwengo, SBL Events exists so brides, grooms, families, and corporate hosts can be fully present with their guests while every technical detail runs quietly in the background. Over 1,500 celebrations across Uganda, we have paired European clear-span marquee strength with warm, tailored staging that turns open grounds into calm luxury pavilions.
                  </p>
                </StaggerItem>
                <StaggerItem>
                  <p>
                    From balanced line-array sound where every toast travels clearly, to bright P2.6 curved LED backdrops and silent backup power, our dedicated on-site crew stays with your celebration from first ground inspection through the final encore.
                  </p>
                </StaggerItem>
              </StaggerContainer>

              <ScrollReveal yOffset={14} delay={0.12} className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="btn-effect-magnetic-outline px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Read Our Full Story</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#4E458E]" />
                </button>
                <span className="text-[11px] text-[#566085] font-medium">
                  Masaka · Lwengo · Nationwide Dispatch
                </span>
              </ScrollReveal>
            </DepthLayer>

            <DepthLayer depth={-0.07} pointerFactor={0.18} className="md:col-span-5 min-w-0">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="relative rounded-3xl overflow-hidden min-h-[260px] sm:min-h-[300px] bg-[#EBF3FC] shadow-[0_24px_64px_-22px_rgba(56,72,128,0.28)] animate-float-slow"
              >
                <img
                  src={sblAboutGardenLightsImg}
                  alt="SBL Events evening lighting and garden pavilion setup"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/72 via-[#18203B]/10 to-transparent flex items-end p-5">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#FCE4D8] font-semibold block">
                      We Design Your Dream
                    </span>
                    <span className="font-display text-base font-bold text-white">
                      Architectural Tents, Sound &amp; Lighting
                    </span>
                  </div>
                </div>
              </motion.div>
            </DepthLayer>
          </div>
        </div>
      </DepthParallaxSection>

      {/* 5. ARCHITECTURAL TWILIGHT CTA BANNER -> FULL-PAGE BOOKING */}
      <ScrollReveal className="max-w-[1320px] mx-auto px-5 sm:px-10 lg:px-14" yOffset={26}>
        <div className="relative rounded-[32px] px-7 sm:px-12 py-12 sm:py-16 border border-[#7D8CE0]/28 bg-gradient-to-br from-[#0F1631] via-[#1C234B] to-[#2B204F] text-white shadow-[0_32px_76px_-24px_rgba(24,32,59,0.48)] overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="pointer-events-none absolute inset-0 z-0">
            <img
              src={sblAboutGardenLightsImg}
              alt="SBL Garden Production Lighting"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover opacity-22 mix-blend-luminosity"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0F1631]/95 via-[#1C234B]/82 to-[#2B204F]/88" />
            <div
              className="absolute -top-24 right-1/4 w-80 h-80 rounded-full opacity-30"
              style={{
                background: 'radial-gradient(circle, rgba(34, 227, 255, 0.45), transparent 70%)',
              }}
            />
            <div
              className="absolute -bottom-24 left-1/4 w-80 h-80 rounded-full opacity-30"
              style={{
                background: 'radial-gradient(circle, rgba(247, 184, 155, 0.42), transparent 70%)',
              }}
            />
            {!prefersReduced && (
              <div
                aria-hidden="true"
                className="animate-shimmer-sweep absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-18deg]"
              />
            )}
          </div>

          <div className="relative z-10 space-y-3 text-center md:text-left max-w-xl min-w-0">
            <p className="text-xs uppercase tracking-[0.22em] text-[#7DE2FF] font-semibold">
              We Design Your Dream
            </p>
            <h3 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-[-0.025em]">
              Ready to Stage Your Next Event?
            </h3>
            <p className="text-sm text-[#D6DEF5] leading-relaxed">
              Open our full reservation page to select marquees, sound, lighting, and dates with instant live availability verification.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
            <HoldToActionButton
              variant="reserve"
              size="lg"
              label="Hold to Book Event"
              holdingLabel="Opening..."
              icon={<Calendar className="w-4 h-4" />}
              trailingIcon={<ArrowRight className="w-4 h-4" />}
              onTrigger={() => openBookingModal()}
              className="w-full sm:w-auto"
            />

            <button
              onClick={() => {
                setCurrentPage('calendar');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="btn-effect-glass-3d w-full sm:w-auto py-3.5 px-6 rounded-full bg-white text-[#18203B] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-4 h-4 text-[#4E458E]" />
              <span>View Dates</span>
            </button>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};
