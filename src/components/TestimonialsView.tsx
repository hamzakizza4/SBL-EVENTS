import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { EventType } from '../types';
import {
  testimonialsBannerBgImg,
  weddingVipGlassLoungeImg,
  kwanjulaRoyalStageImg,
  COMPANY_CONTACT_INFO,
} from '../data/mockData';
import { ReviewAvatar } from './ReviewAvatar';
import { GeometricHeroBanner } from './GeometricHeroBanner';
import { ScrollReveal, StaggerContainer, StaggerItem } from './ScrollReveal';
import { ParallaxTiltCard } from './DepthParallaxLayers';
import {
  Star,
  Plus,
  X,
  Send,
  MessageCircle,
  Heart,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Calendar,
  CheckCircle2,
  Sparkles,
  Quote,
  Pencil,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HoldToActionButton } from './HoldToActionButton';
import { SplitConfirmButton } from './SplitConfirmButton';

export const TestimonialsView: React.FC = () => {
  const {
    testimonials,
    addTestimonial,
    openBookingModal,
    isAdminLoggedIn,
    openCardEditor,
    deleteTestimonial,
    showToast,
  } = useApp();

  const [filterType, setFilterType] = useState<string>('all');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [slideProgress, setSlideProgress] = useState<number>(0);

  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [companyOrEvent, setCompanyOrEvent] = useState('');
  const [content, setContent] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [eventType, setEventType] = useState<EventType>('wedding');

  const carouselTestimonials = React.useMemo(() => {
    return testimonials.filter((test) => test.approved);
  }, [testimonials]);

  useEffect(() => {
    if (currentSlide >= carouselTestimonials.length) {
      setCurrentSlide(0);
    }
  }, [carouselTestimonials.length, currentSlide]);

  const SLIDE_DURATION_MS = 5500;
  const TICK_INTERVAL_MS = 50;

  useEffect(() => {
    if (!isPlaying || isHovered || isSubmitModalOpen || carouselTestimonials.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setSlideProgress((prev) => {
        const next = prev + (TICK_INTERVAL_MS / SLIDE_DURATION_MS) * 100;
        if (next >= 100) {
          setDirection(1);
          setCurrentSlide((curr) => (curr + 1) % carouselTestimonials.length);
          return 0;
        }
        return next;
      });
    }, TICK_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isPlaying, isHovered, isSubmitModalOpen, carouselTestimonials.length]);

  const handleNextSlide = () => {
    setDirection(1);
    setCurrentSlide((curr) => (curr + 1) % carouselTestimonials.length);
    setSlideProgress(0);
  };

  const handlePrevSlide = () => {
    setDirection(-1);
    setCurrentSlide((curr) => (curr - 1 + carouselTestimonials.length) % carouselTestimonials.length);
    setSlideProgress(0);
  };

  const handleGoToSlide = (index: number) => {
    if (index === currentSlide) return;
    setDirection(index > currentSlide ? 1 : -1);
    setCurrentSlide(index);
    setSlideProgress(0);
  };

  const toggleAutoPlay = () => {
    setIsPlaying((prev) => !prev);
    if (!isPlaying) setSlideProgress(0);
  };

  const filteredReviews = testimonials.filter((test) => {
    if (!test.approved) return false;
    if (filterType === 'all') return true;
    return test.eventType === filterType;
  });

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !content.trim() || !companyOrEvent.trim()) return;

    addTestimonial({
      author,
      role: role || 'Event Host',
      companyOrEvent,
      content,
      rating,
      eventType,
      avatarIcon: eventType === 'wedding' ? 'heart' : eventType === 'corporate' ? 'building' : 'sparkles',
    });

    setAuthor('');
    setRole('');
    setCompanyOrEvent('');
    setContent('');
    setRating(5);
    setIsSubmitModalOpen(false);
  };

  const activeTestimonial = carouselTestimonials[currentSlide] || carouselTestimonials[0];

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 80 : -80, opacity: 0, scale: 0.97 }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: 'spring' as const, stiffness: 280, damping: 28 },
        opacity: { duration: 0.35 },
        scale: { duration: 0.35 },
      },
    },
    exit: (dir: number) => ({
      x: dir < 0 ? 80 : -80,
      opacity: 0,
      scale: 0.97,
      transition: {
        x: { type: 'spring' as const, stiffness: 280, damping: 28 },
        opacity: { duration: 0.25 },
        scale: { duration: 0.25 },
      },
    }),
  };

  return (
    <div id="testimonials-view" className="w-full overflow-x-clip pb-28 space-y-16 sm:space-y-20 text-[#18203B]">
      <GeometricHeroBanner
        badgeText="Real Client Stories, Ratings & Community Trust"
        badgeIcon={<Heart className="w-4 h-4 text-[#C45E37]" />}
        accentHeading="CLIENT SATISFACTION"
        primaryHeading="WHAT OUR CLIENTS SAY"
        description="From glamorous weddings and VIP introduction ceremonies in Masaka and Kampala to international corporate galas and peer event planners using our B2B tent lending fleet, discover verified client experiences."
        mainImage={testimonialsBannerBgImg}
        secondaryImage={weddingVipGlassLoungeImg}
        tertiaryImage={kwanjulaRoyalStageImg}
        bgPatternImage={testimonialsBannerBgImg}
        primaryCta={{
          label: 'Share Your Experience',
          onClick: () => setIsSubmitModalOpen(true),
          icon: <Plus className="w-4 h-4" />,
        }}
        secondaryCta={{
          label: 'WhatsApp Feedback',
          href: COMPANY_CONTACT_INFO.whatsappUrl,
          isExternal: true,
          variant: 'whatsapp',
          icon: <MessageCircle className="w-4 h-4" />,
        }}
        stats={[
          { value: '4.98 / 5.0', label: 'Average Rating' },
          { value: '500+ Events', label: 'Flawlessly Delivered' },
          { value: '99.4%', label: 'Client Recommendation' },
        ]}
      />

      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        {/* OPEN-CANVAS SPOTLIGHT CAROUSEL */}
        <section
          id="testimonials-carousel-section"
          className="relative border-y border-[#5C6CA8]/18 py-8 sm:py-12 overflow-hidden text-[#18203B]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#FCE4D8]/50 rounded-full filter blur-3xl pointer-events-none animate-float-slow" />
          <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-[#DCEBF9]/60 rounded-full filter blur-3xl pointer-events-none animate-float-reverse" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#5C6CA8]/14 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#EFEAF9] border border-[#C3B4EE]/50 flex items-center justify-center text-[#4E458E]">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4E458E]">
                    Live Client Feedback Spotlight
                  </span>
                  <span className="text-[10px] font-medium text-[#2B5C8F]">
                    · {isHovered ? 'Paused on Hover' : isPlaying ? 'Auto-Playing' : 'Paused'}
                  </span>
                </div>
                <h3 className="text-lg sm:text-2xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em]">
                  Featured Client Testimonials
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <span className="text-xs font-mono font-semibold text-[#566085] mr-2">
                <span className="text-[#4E458E] font-bold">
                  {carouselTestimonials.length > 0 ? String(currentSlide + 1).padStart(2, '0') : '00'}
                </span>
                {' / '}
                <span>{String(carouselTestimonials.length).padStart(2, '0')}</span>
              </span>

              <button
                type="button"
                disabled={carouselTestimonials.length === 0}
                onClick={toggleAutoPlay}
                title={isPlaying ? 'Pause Autoplay' : 'Resume Autoplay'}
                className="btn-effect-glass-3d p-2.5 cursor-pointer disabled:opacity-40"
                aria-label={isPlaying ? 'Pause Autoplay' : 'Resume Autoplay'}
              >
                {isPlaying ? <Pause className="w-4 h-4 text-[#4E458E]" /> : <Play className="w-4 h-4 text-[#18203B]" />}
              </button>

              <button
                type="button"
                disabled={carouselTestimonials.length <= 1}
                onClick={handlePrevSlide}
                title="Previous Testimonial"
                className="btn-effect-glass-3d p-2.5 cursor-pointer disabled:opacity-40"
                aria-label="Previous Testimonial"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                disabled={carouselTestimonials.length <= 1}
                onClick={handleNextSlide}
                title="Next Testimonial"
                className="btn-effect-glass-3d p-2.5 cursor-pointer disabled:opacity-40"
                aria-label="Next Testimonial"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative min-h-[260px] py-8 z-10 flex flex-col justify-center">
            <div className="absolute right-2 top-4 opacity-[0.1] pointer-events-none select-none">
              <Quote className="w-40 h-40 sm:w-52 sm:h-52 text-[#C3B4EE]" />
            </div>

            <AnimatePresence mode="wait" custom={direction}>
              {activeTestimonial ? (
                <motion.div
                  key={activeTestimonial.id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(_, { offset }) => {
                    if (offset.x > 60) handlePrevSlide();
                    else if (offset.x < -60) handleNextSlide();
                  }}
                  className="space-y-6 cursor-grab active:cursor-grabbing"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      {[...Array(activeTestimonial.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#E27B58] text-[#E27B58]" />
                      ))}
                      <span className="text-xs font-bold text-[#B55432] ml-2 font-mono">5.0 / 5.0</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#4E458E] uppercase tracking-[0.14em] bg-[#EFEAF9] px-3 py-1 rounded-md border border-[#C3B4EE]/50">
                        {activeTestimonial.eventType.replace('_', ' ')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1E6B52] bg-[#E3F5EE] px-3 py-1 rounded-md border border-[#96D7BE]">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified SBL Client
                      </span>
                    </div>
                  </div>

                  <blockquote className="text-base sm:text-xl lg:text-2xl font-normal leading-relaxed text-[#18203B] italic tracking-normal">
                    &ldquo;{activeTestimonial.content}&rdquo;
                  </blockquote>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#5C6CA8]/14">
                    <div className="flex items-center gap-4">
                      <ReviewAvatar
                        name={activeTestimonial.author}
                        avatarIcon={activeTestimonial.avatarIcon}
                        avatarBg={activeTestimonial.avatarBg}
                        size="lg"
                      />
                      <div>
                        <h4 className="font-bold text-base sm:text-lg text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                          {activeTestimonial.author}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#4E458E] font-medium">
                          {activeTestimonial.role}
                        </p>
                        <p className="text-xs text-[#566085] flex items-center gap-2 mt-0.5">
                          <span>{activeTestimonial.companyOrEvent}</span>
                          {activeTestimonial.date && (
                            <>
                              <span>•</span>
                              <span>{activeTestimonial.date}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isAdminLoggedIn && (
                        <>
                          <button
                            type="button"
                            onClick={() => openCardEditor('testimonial', activeTestimonial)}
                            className="btn-effect-glass-3d px-3.5 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
                            title="Edit Testimonial (Admin)"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <SplitConfirmButton
                            compact
                            intent="danger"
                            triggerLabel="Delete"
                            cancelLabel="Keep"
                            confirmLabel="Confirm"
                            title="Permanently delete review (Admin)"
                            onConfirm={() => {
                              deleteTestimonial(activeTestimonial.id);
                              showToast('Review Deleted', `Testimonial by "${activeTestimonial.author}" removed permanently.`, 'success');
                            }}
                          />
                        </>
                      )}
                      <HoldToActionButton
                        variant="reserve"
                        size="sm"
                        label="Hold to Book Setup"
                        holdingLabel="Reserving..."
                        icon={<Calendar className="w-3.5 h-3.5" />}
                        onTrigger={() =>
                          openBookingModal({
                            eventType: (activeTestimonial.eventType === 'corporate' ? 'corporate' : 'wedding') as EventType,
                            location: activeTestimonial.companyOrEvent,
                          })
                        }
                      />
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center py-8 space-y-3">
                  <Heart className="w-8 h-8 text-[#C45E37] mx-auto" />
                  <h4 className="font-syne text-lg font-bold text-[#18203B]">
                    No Published Reviews Yet
                  </h4>
                  <p className="text-xs sm:text-sm text-[#566085] max-w-md mx-auto">
                    Have you hosted an event with SBL Events? Share your experience below and help future clients plan with confidence.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(true)}
                    className="tactile-pill-btn px-6 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Write First Review</span>
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative w-full h-1.5 bg-[#EBF3FC] rounded-full overflow-hidden mt-2">
            <motion.div
              className="h-full bg-gradient-to-r from-[#9CC8EC] via-[#C3B4EE] to-[#F7B89B]"
              style={{ width: `${slideProgress}%` }}
              transition={{ ease: 'linear' }}
            />
          </div>

          <div className="flex items-center justify-center gap-2 pt-6 flex-wrap">
            {carouselTestimonials.map((test, index) => {
              const isActive = index === currentSlide;
              return (
                <button
                  key={test.id || index}
                  type="button"
                  onClick={() => handleGoToSlide(index)}
                  title={`View feedback from ${test.author}`}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs transition-all duration-200 cursor-pointer border ${
                    isActive
                      ? 'btn-effect-shimmer font-semibold'
                      : 'bg-[#EBF3FC]/70 text-[#566085] hover:text-[#18203B] border-[#5C6CA8]/16'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-[#4E458E]' : 'bg-[#F7B89B]'}`} />
                  <span className="truncate max-w-[140px]">{test.author.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* FILTER & SUBMIT ROW */}
        <ScrollReveal className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-3xl border border-[#5C6CA8]/18 bg-white/90 shadow-sm" yOffset={25}>
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {[
              { id: 'all', label: 'All Reviews' },
              { id: 'wedding', label: 'Weddings' },
              { id: 'corporate', label: 'Corporate Galas' },
              { id: 'concert_festival', label: 'Concerts & Stages' },
              { id: 'tent_lending_b2b', label: 'B2B Tent Lending' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all border cursor-pointer ${
                  filterType === f.id
                    ? 'btn-effect-shimmer font-semibold'
                    : 'bg-[#EBF3FC]/70 text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsSubmitModalOpen(true)}
            className="btn-effect-peach w-full sm:w-auto py-2.5 px-5 text-xs whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Write a Testimonial</span>
          </button>
        </ScrollReveal>

        {/* REVIEWS GRID (2 CARDS AT A TIME) */}
        {filteredReviews.length > 0 ? (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6" staggerDelay={0.05}>
            {filteredReviews.map((test) => (
              <StaggerItem key={test.id}>
                <ParallaxTiltCard className="relative bg-white/92 border border-[#5C6CA8]/18 hover:border-[#4E458E]/40 rounded-3xl p-6 sm:p-7 space-y-4 flex flex-col justify-between h-full transition-all duration-300 group shadow-[0_18px_45px_-22px_rgba(56,72,128,0.18)]">
                  {isAdminLoggedIn && (
                    <div className="flex items-center justify-end gap-1.5 -mt-1 -mr-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCardEditor('testimonial', test);
                        }}
                        className="btn-effect-glass-3d px-2.5 py-1 text-[11px] flex items-center gap-1 cursor-pointer"
                        title="Edit Review (Admin)"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <SplitConfirmButton
                        compact
                        intent="danger"
                        triggerLabel="Delete"
                        cancelLabel="Keep"
                        confirmLabel="Confirm"
                        title="Permanently delete review (Admin)"
                        onConfirm={() => {
                          deleteTestimonial(test.id);
                          showToast('Review Deleted', `Testimonial by "${test.author}" removed permanently.`, 'success');
                        }}
                      />
                    </div>
                  )}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {[...Array(test.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-[#E27B58] text-[#E27B58]" />
                        ))}
                      </div>
                      <span className="text-[10px] font-semibold text-[#4E458E] uppercase bg-[#EFEAF9] px-2.5 py-0.5 rounded-md border border-[#C3B4EE]/50 truncate max-w-[160px]">
                        {test.eventType.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#566085] leading-relaxed italic">
                      &ldquo;{test.content}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-[#5C6CA8]/14">
                    <ReviewAvatar
                      name={test.author}
                      avatarIcon={test.avatarIcon}
                      avatarBg={test.avatarBg}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-[#18203B] truncate font-['Syne']">{test.author}</h4>
                      <p className="text-[11px] text-[#2B5C8F] font-medium truncate">{test.role}</p>
                      <p className="text-[10px] text-[#566085] truncate">{test.companyOrEvent}</p>
                    </div>
                  </div>
                </ParallaxTiltCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="p-10 rounded-3xl border border-[#5C6CA8]/18 bg-white/90 text-center space-y-3">
            <p className="font-syne text-base font-bold text-[#18203B]">
              {filterType === 'all' ? 'No Client Reviews Published Yet' : 'No Reviews in This Category Yet'}
            </p>
            <p className="text-xs text-[#566085]">
              Submit your review using the button above — approved client stories appear right here.
            </p>
          </div>
        )}
      </div>

      {/* SUBMIT REVIEW MODAL */}
      <AnimatePresence>
        {isSubmitModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md overflow-y-auto"
            onClick={() => setIsSubmitModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-xl w-full rounded-3xl p-6 sm:p-8 bg-[#F9FBFF] text-[#18203B] border border-[#5C6CA8]/25 shadow-2xl space-y-6 my-8"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#5C6CA8]/16">
                <div>
                  <h3 className="text-xl font-bold font-['Syne'] tracking-[-0.02em] text-[#18203B]">
                    Share Your SBL Experience
                  </h3>
                  <p className="text-xs text-[#566085] mt-0.5">
                    Your feedback helps future clients plan with confidence.
                  </p>
                </div>
                <button
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="p-2 rounded-lg text-[#566085] hover:text-[#18203B] hover:bg-[#EFEAF9] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-[#18203B]">Your Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Jenkins"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      className="w-full bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl p-3 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-[#18203B]">Your Role / Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Bride / Event Director"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl p-3 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-[#18203B]">Company or Event Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kato Wedding / Tech Summit"
                      value={companyOrEvent}
                      onChange={(e) => setCompanyOrEvent(e.target.value)}
                      className="w-full bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl p-3 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-[#18203B]">Event Category</label>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as EventType)}
                      className="w-full bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl p-3 text-[#18203B] focus:outline-none focus:border-[#4E458E] cursor-pointer"
                    >
                      <option value="wedding">Luxury Wedding</option>
                      <option value="corporate">Corporate Gala / Expo</option>
                      <option value="concert_festival">Concert / Stage Festival</option>
                      <option value="tent_lending_b2b">B2B Tent Lending</option>
                      <option value="private">Private Celebration</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-[#18203B]">Overall Rating (1 - 5 Stars)</label>
                  <div className="flex items-center gap-2 pt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating ? 'fill-[#E27B58] text-[#E27B58]' : 'text-[#5C6CA8]/25'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs text-[#B55432] ml-2 font-semibold">{rating} out of 5</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-[#18203B]">Your Review &amp; Comments *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tell us about the tent setup, sound clarity, MC performance, or overall execution..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl p-3 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="btn-effect-magnetic-outline py-2.5 px-5 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="tactile-pill-btn py-2.5 px-6 text-xs inline-flex items-center gap-1.5 cursor-pointer">
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Review</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
