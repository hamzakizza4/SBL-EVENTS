import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Page } from '../types';
import { getTodayDateString } from '../utils/bookingDateUtils';
import { HoldToActionButton } from './HoldToActionButton';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Calendar,
  CalendarDays,
  Calculator,
  Check,
  CheckCircle2,
  Compass,
  Hand,
  Layers,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';

export interface TourStep {
  id: string;
  page: Exclude<Page, 'admin'>;
  targetSelector: string;
  fallbackSelector?: string;
  badge: string;
  shortLabel: string;
  title: string;
  description: string;
  actionPrompt: string;
  icon: React.ReactNode;
  scrollBlock?: ScrollLogicalPosition;
}

const PUBLIC_TOUR_STEPS: TourStep[] = [
  {
    id: 'overview-nav',
    page: 'home',
    targetSelector: '#main-navbar',
    fallbackSelector: '#home-view',
    badge: '01 · Site Navigation',
    shortLabel: 'Menu',
    title: 'Navigate & Search Anywhere',
    description:
      'Use the top menu (or mobile bottom dock) to move between Home, Services, 3D Studio, Portfolio, Schedule, and Contact. Notice Search & Tour Guide are always one tap away.',
    actionPrompt: 'Try clicking a menu link or run the demo highlight below.',
    icon: <Compass className="w-4 h-4 text-[#4E458E]" />,
    scrollBlock: 'start',
  },
  {
    id: 'hero-3d-pavilion',
    page: 'home',
    targetSelector: '#hero-3d-showcase-wrap',
    fallbackSelector: '#home-view',
    badge: '02 · Live 3D Pavilion',
    shortLabel: '3D Rig',
    title: 'Orbit, Re-Light & Explode the 3D Tent',
    description:
      'Drag anywhere inside this live WebGL stage to rotate our 20m clear-span pavilion. Use its bottom dock to switch Royal Gold / Concert FX neon lighting or explode the canopy & trusses.',
    actionPrompt: 'Drag the 3D stage directly or click Switch Neon Lighting below!',
    icon: <Box className="w-4 h-4 text-[#2B5C8F]" />,
    scrollBlock: 'center',
  },
  {
    id: 'home-hold-actions',
    page: 'home',
    targetSelector: '#hero-actions-bar',
    fallbackSelector: '#hero-book-event-btn',
    badge: '03 · Press-and-Hold Safety',
    shortLabel: 'Hold',
    title: 'Hold-to-Confirm Safety Controls',
    description:
      'Actions like Hold to Book Event, Hold to Call, and Hold for WhatsApp fill smoothly while you hold for ~0.6s—preventing accidental taps while connecting you fast.',
    actionPrompt: 'Test the safe Practice Hold button below, or tap Instant Quote / Track Booking.',
    icon: <Hand className="w-4 h-4 text-[#4E458E]" />,
    scrollBlock: 'center',
  },
  {
    id: 'services-filters',
    page: 'services',
    targetSelector: '#services-category-filters',
    fallbackSelector: '#services-view',
    badge: '04 · Services Categories',
    shortLabel: 'Filter',
    title: 'Filter Fleet by Equipment Category',
    description:
      'Narrow down Mega Tents, Intelligent Lighting, Daylight LED Walls, Line-Array Sound, VIP Restrooms, or B2B Equipment Hire in one tap.',
    actionPrompt: 'Click any glowing category pill inside the spotlight to filter live!',
    icon: <Layers className="w-4 h-4 text-[#4E458E]" />,
    scrollBlock: 'center',
  },
  {
    id: 'services-card-inspect',
    page: 'services',
    targetSelector: '#services-first-card',
    fallbackSelector: '#services-cards-grid',
    badge: '05 · Packages & Specs',
    shortLabel: 'Packages',
    title: 'Inspect Photos & Hold to Book a Package',
    description:
      'Every card shows base UGX pricing plus photo & reel counts. Tap the (i) info button to inspect gallery photos & specs, or Hold to Book to pre-fill your booking form automatically.',
    actionPrompt: 'Tap (i) inside this highlighted card or run Preview Specs below.',
    icon: <Sparkles className="w-4 h-4 text-[#B55432]" />,
    scrollBlock: 'center',
  },
  {
    id: 'instant-quote',
    page: 'services',
    targetSelector: '#services-quote-builder-anchor',
    fallbackSelector: '#services-view',
    badge: '06 · Instant UGX Calculator',
    shortLabel: 'Quote',
    title: 'Calculate Live UGX Pricing & Deposit',
    description:
      'Select your event type, adjust guest count and rental days, pick dispatch zone and Cummins generator power, and get an itemized UGX estimate with 30% booking deposit.',
    actionPrompt: 'Slide guest count or click Apply Quote to Reservation inside the spotlight.',
    icon: <Calculator className="w-4 h-4 text-[#4E458E]" />,
    scrollBlock: 'center',
  },
  {
    id: 'booking-date-availability',
    page: 'booking',
    targetSelector: '#booking-date-section',
    fallbackSelector: '#booking-reservation-form',
    badge: '07 · Booking & Today Date Check',
    shortLabel: 'Booking',
    title: 'Verify Real-Time Date & Rigging Buffers',
    description:
      'Your Event Date defaults to today’s exact date and checks live schedule conflicts—including pre-event rigging buffer days—showing instant green availability before you submit.',
    actionPrompt: 'Change the Event Date, Surface, or Guest slider right inside the spotlight.',
    icon: <Calendar className="w-4 h-4 text-[#4E458E]" />,
    scrollBlock: 'center',
  },
  {
    id: 'track-booking',
    page: 'lookup',
    targetSelector: '#booking-lookup-panel',
    fallbackSelector: '#contact-booking-view',
    badge: '08 · Self-Service Tracker',
    shortLabel: 'Tracker',
    title: 'Track Status & Payment Balance Anytime',
    description:
      'After reserving, you receive a reference code (like SBL-2026-1234). Return here with your code or phone number to see live approval status, rigging timeline, and deposit balance.',
    actionPrompt: 'Tap Focus Tracker Input below or enter your code directly.',
    icon: <Search className="w-4 h-4 text-[#2B5C8F]" />,
    scrollBlock: 'center',
  },
  {
    id: 'schedule-calendar',
    page: 'calendar',
    targetSelector: '#calendar-schedule-card',
    fallbackSelector: '#calendar-view',
    badge: '09 · Live Monthly Schedule',
    shortLabel: 'Calendar',
    title: 'Check This Month & Reserve Open Dates',
    description:
      'The live calendar opens directly on our current month with today’s exact date highlighted. Tap any green Open date to inspect availability or press Hold to Reserve straight from that day.',
    actionPrompt: 'Click any date on the live grid (or Jump to Today) to finish!',
    icon: <CalendarDays className="w-4 h-4 text-[#4E458E]" />,
    scrollBlock: 'center',
  },
];

export const OPEN_WEBSITE_TOUR_EVENT = 'sbl:open-tour';

export function openWebsiteTour(stepIndex: number = 0) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_WEBSITE_TOUR_EVENT, { detail: { stepIndex } }));
}

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const WebsiteTourGuide: React.FC = () => {
  const { currentPage, setCurrentPage, openBookingModal, showToast } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [completedStepIds, setCompletedStepIds] = useState<Set<string>>(() => new Set());
  const [pulseBeacon, setPulseBeacon] = useState(false);
  const [demoFeedback, setDemoFeedback] = useState<string | null>(null);
  const [practiceHoldCount, setPracticeHoldCount] = useState(0);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  const activeTargetElRef = useRef<HTMLElement | null>(null);
  const rafMeasureRef = useRef<number>(0);

  const activeStep = PUBLIC_TOUR_STEPS[stepIndex] || PUBLIC_TOUR_STEPS[0];
  const todayStr = getTodayDateString();

  const closeTour = useCallback(() => {
    setIsOpen(false);
    setTargetRect(null);
    setDemoFeedback(null);
    activeTargetElRef.current = null;
  }, []);

  const markStepCompleted = useCallback((stepId: string, feedbackText?: string) => {
    setCompletedStepIds((prev) => {
      if (prev.has(stepId)) return prev;
      const next = new Set(prev);
      next.add(stepId);
      return next;
    });
    if (feedbackText) {
      setDemoFeedback(feedbackText);
    }
  }, []);

  // Strictly public-only: close automatically if user enters Admin Portal
  useEffect(() => {
    if (currentPage === 'admin' && isOpen) {
      closeTour();
    }
  }, [currentPage, isOpen, closeTour]);

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ stepIndex?: number }>).detail;
      const requestedIdx =
        typeof detail?.stepIndex === 'number'
          ? Math.max(0, Math.min(PUBLIC_TOUR_STEPS.length - 1, detail.stepIndex))
          : 0;
      setStepIndex(requestedIdx);
      setDemoFeedback(null);
      setIsOpen(true);
    };

    window.addEventListener(OPEN_WEBSITE_TOUR_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_WEBSITE_TOUR_EVENT, handleOpen);
  }, []);

  const measureCurrentTarget = useCallback(() => {
    if (!isOpen) return;
    const el = activeTargetElRef.current;
    if (!el || !document.body.contains(el)) {
      setTargetRect(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      setTargetRect(null);
      return;
    }

    const pad = 8;
    const clampedTop = Math.max(4, rect.top - pad);
    const clampedLeft = Math.max(4, rect.left - pad);
    const maxW = Math.max(80, window.innerWidth - clampedLeft - 4);
    const maxH = Math.max(48, Math.min(rect.height + pad * 2, window.innerHeight - clampedTop - 8));

    setTargetRect({
      top: clampedTop,
      left: clampedLeft,
      width: Math.min(rect.width + pad * 2, maxW),
      height: maxH,
    });
  }, [isOpen]);

  // Navigate to step's page, locate target element, scroll smoothly, and listen for live interactions inside spotlight
  useEffect(() => {
    if (!isOpen) return;
    setDemoFeedback(null);

    if (currentPage !== activeStep.page) {
      setCurrentPage(activeStep.page);
    }

    let cancelled = false;
    let attempts = 0;
    let pollTimer: number | null = null;
    let settleTimer: number | null = null;
    let detachTargetListeners: (() => void) | null = null;

    const locateAndFocus = () => {
      if (cancelled) return;
      const primary = document.querySelector<HTMLElement>(activeStep.targetSelector);
      const fallback = activeStep.fallbackSelector
        ? document.querySelector<HTMLElement>(activeStep.fallbackSelector)
        : null;
      const target = primary || fallback;

      if (!target) {
        attempts += 1;
        if (attempts < 40) {
          pollTimer = window.setTimeout(locateAndFocus, 80);
        } else {
          setTargetRect(null);
        }
        return;
      }

      activeTargetElRef.current = target;

      if (activeStep.targetSelector === '#main-navbar') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        target.scrollIntoView({
          behavior: 'smooth',
          block: activeStep.scrollBlock || 'center',
        });
      }

      measureCurrentTarget();
      settleTimer = window.setTimeout(() => {
        if (!cancelled) measureCurrentTarget();
      }, 420);

      const handleLiveInteract = () => {
        markStepCompleted(activeStep.id, 'Nice! Live interaction detected.');
      };

      target.addEventListener('pointerdown', handleLiveInteract, { passive: true });
      target.addEventListener('change', handleLiveInteract, { passive: true });
      target.addEventListener('input', handleLiveInteract, { passive: true });

      detachTargetListeners = () => {
        target.removeEventListener('pointerdown', handleLiveInteract);
        target.removeEventListener('change', handleLiveInteract);
        target.removeEventListener('input', handleLiveInteract);
      };
    };

    pollTimer = window.setTimeout(locateAndFocus, 70);

    return () => {
      cancelled = true;
      if (pollTimer !== null) clearTimeout(pollTimer);
      if (settleTimer !== null) clearTimeout(settleTimer);
      if (detachTargetListeners) detachTargetListeners();
    };
  }, [isOpen, stepIndex, activeStep, currentPage, setCurrentPage, measureCurrentTarget, markStepCompleted]);

  // Keep spotlight pinned accurately on scroll & resize
  useEffect(() => {
    if (!isOpen) return;

    const scheduleMeasure = () => {
      setViewportSize({ w: window.innerWidth, h: window.innerHeight });
      if (rafMeasureRef.current) return;
      rafMeasureRef.current = requestAnimationFrame(() => {
        rafMeasureRef.current = 0;
        measureCurrentTarget();
      });
    };

    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
      if (rafMeasureRef.current) {
        cancelAnimationFrame(rafMeasureRef.current);
        rafMeasureRef.current = 0;
      }
    };
  }, [isOpen, measureCurrentTarget]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeTour();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setStepIndex((prev) => (prev < PUBLIC_TOUR_STEPS.length - 1 ? prev + 1 : prev));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIndex((prev) => (prev > 0 ? prev - 1 : prev));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeTour]);

  // Real DOM interactive demo triggers per step
  const runStepInteractiveDemo = () => {
    switch (activeStep.id) {
      case 'overview-nav': {
        const navIds = ['nav-link-home', 'nav-link-services', 'nav-link-stage-planner', 'nav-link-gallery', 'nav-link-calendar', 'nav-link-contact'];
        navIds.forEach((id, i) => {
          const el = document.getElementById(id);
          if (!el) return;
          setTimeout(() => {
            el.classList.add('ring-2', 'ring-[#7DE2FF]', 'rounded-lg', 'px-1.5');
            setTimeout(() => {
              el.classList.remove('ring-2', 'ring-[#7DE2FF]', 'rounded-lg', 'px-1.5');
            }, 650);
          }, i * 110);
        });
        markStepCompleted(activeStep.id, 'Highlighted live navigation bar!');
        break;
      }

      case 'hero-3d-pavilion': {
        const wrap = document.getElementById('hero-3d-showcase-wrap');
        if (wrap) {
          const moodBtns = wrap.querySelectorAll<HTMLButtonElement>('[aria-label="Pavilion Neon Lighting Mood"] button');
          const explodeBtn = Array.from(wrap.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
            /Explode Rig|Assemble/i.test(b.textContent || '')
          );
          if (moodBtns.length >= 3) {
            moodBtns[1].click();
            setTimeout(() => {
              explodeBtn?.click();
            }, 450);
          }
        }
        markStepCompleted(activeStep.id, 'Switched 3D Neon Mood & Exploded Pavilion Rig!');
        break;
      }

      case 'services-filters': {
        const tentsBtn = document.querySelector<HTMLButtonElement>('[data-tour-cat="tents"]');
        const allBtn = document.querySelector<HTMLButtonElement>('[data-tour-cat="all"]');
        if (tentsBtn && allBtn) {
          const isAlreadyTents = tentsBtn.className.includes('btn-effect-shimmer');
          (isAlreadyTents ? allBtn : tentsBtn).click();
          markStepCompleted(
            activeStep.id,
            isAlreadyTents ? 'Reset filter to All Services!' : 'Filtered live to Mega Tents & Stages!'
          );
        }
        break;
      }

      case 'services-card-inspect': {
        const card = document.getElementById('services-first-card');
        const infoBtn = card?.querySelector<HTMLButtonElement>('button[title="View Photos & Videos"]');
        if (infoBtn) {
          infoBtn.click();
          markStepCompleted(activeStep.id, 'Opened full photos, video reels & technical specs!');
        }
        break;
      }

      case 'instant-quote': {
        const anchor = document.getElementById('services-quote-builder-anchor');
        const rangeInput = anchor?.querySelector<HTMLInputElement>('input[type="range"]');
        if (rangeInput) {
          rangeInput.focus();
          rangeInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        markStepCompleted(activeStep.id, 'Quote Builder focused—adjust sliders to update UGX live!');
        break;
      }

      case 'booking-date-availability': {
        const section = document.getElementById('booking-date-section');
        const todayBtn = Array.from(section?.querySelectorAll<HTMLButtonElement>('button') || []).find((b) =>
          (b.textContent || '').includes('Today:')
        );
        todayBtn?.click();
        markStepCompleted(activeStep.id, `Verified availability for today (${todayStr})!`);
        break;
      }

      case 'track-booking': {
        const input = document.getElementById('booking-lookup-input') as HTMLInputElement | null;
        if (input) {
          input.focus();
          input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        markStepCompleted(activeStep.id, 'Tracker input ready—enter Reference Code or Phone!');
        break;
      }

      case 'schedule-calendar': {
        const todayCell = document.querySelector<HTMLElement>(`[data-date="${todayStr}"]`);
        if (todayCell) {
          todayCell.click();
          todayCell.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        markStepCompleted(activeStep.id, `Selected Today (${todayStr}) on the live calendar!`);
        break;
      }

      default:
        break;
    }
  };

  if (!isOpen || currentPage === 'admin') return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === PUBLIC_TOUR_STEPS.length - 1;
  const isMobileViewport = viewportSize.w < 768;
  const isStepDone = completedStepIds.has(activeStep.id);
  const progressPercent = ((stepIndex + 1) / PUBLIC_TOUR_STEPS.length) * 100;

  // Smart desktop card placement avoiding the spotlight rect
  let desktopPopoverStyle: React.CSSProperties = {
    right: 24,
    bottom: 24,
  };

  if (!isMobileViewport && targetRect) {
    const cardWidth = Math.min(440, viewportSize.w - 32);
    const estCardHeight = 365;
    const spaceBelow = viewportSize.h - (targetRect.top + targetRect.height);
    const spaceAbove = targetRect.top;
    const spaceRight = viewportSize.w - (targetRect.left + targetRect.width);
    const spaceLeft = targetRect.left;

    const clampedLeft = Math.max(
      16,
      Math.min(
        viewportSize.w - cardWidth - 16,
        targetRect.left + targetRect.width / 2 - cardWidth / 2
      )
    );

    if (spaceBelow >= estCardHeight + 18) {
      desktopPopoverStyle = {
        top: targetRect.top + targetRect.height + 14,
        left: clampedLeft,
        width: cardWidth,
      };
    } else if (spaceAbove >= estCardHeight + 18) {
      desktopPopoverStyle = {
        top: Math.max(16, targetRect.top - estCardHeight - 14),
        left: clampedLeft,
        width: cardWidth,
      };
    } else if (spaceRight >= cardWidth + 24) {
      desktopPopoverStyle = {
        top: Math.max(20, Math.min(viewportSize.h - estCardHeight - 20, targetRect.top)),
        left: targetRect.left + targetRect.width + 16,
        width: cardWidth,
      };
    } else if (spaceLeft >= cardWidth + 24) {
      desktopPopoverStyle = {
        top: Math.max(20, Math.min(viewportSize.h - estCardHeight - 20, targetRect.top)),
        left: Math.max(16, targetRect.left - cardWidth - 16),
        width: cardWidth,
      };
    } else {
      desktopPopoverStyle = {
        bottom: 20,
        right: 20,
        width: cardWidth,
      };
    }
  }

  const handleOutsideBackdropClick = () => {
    setPulseBeacon(true);
    setTimeout(() => setPulseBeacon(false), 600);
  };

  return (
    <div
      id="website-tour-guide-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Interactive Website Tour Guide Step ${stepIndex + 1} of ${PUBLIC_TOUR_STEPS.length}`}
      className="fixed inset-0 z-[85] pointer-events-none"
    >
      {/* 4-Panel Dimmed Backdrop framing the UNOBSCURED, 100% Interactive Spotlight Cutout */}
      {targetRect ? (
        <>
          <div
            onClick={handleOutsideBackdropClick}
            className="fixed left-0 right-0 top-0 bg-[#0F1631]/52 pointer-events-auto transition-all duration-300"
            style={{ height: Math.max(0, targetRect.top) }}
          />
          <div
            onClick={handleOutsideBackdropClick}
            className="fixed left-0 right-0 bottom-0 bg-[#0F1631]/52 pointer-events-auto transition-all duration-300"
            style={{ top: targetRect.top + targetRect.height }}
          />
          <div
            onClick={handleOutsideBackdropClick}
            className="fixed left-0 bg-[#0F1631]/52 pointer-events-auto transition-all duration-300"
            style={{
              top: targetRect.top,
              height: targetRect.height,
              width: Math.max(0, targetRect.left),
            }}
          />
          <div
            onClick={handleOutsideBackdropClick}
            className="fixed right-0 bg-[#0F1631]/52 pointer-events-auto transition-all duration-300"
            style={{
              top: targetRect.top,
              height: targetRect.height,
              left: targetRect.left + targetRect.width,
            }}
          />

          {/* Spring-Animated Glowing Spotlight Cutout Frame */}
          <motion.div
            aria-hidden="true"
            animate={{
              top: targetRect.top,
              left: targetRect.left,
              width: targetRect.width,
              height: targetRect.height,
              scale: pulseBeacon ? 1.015 : 1,
            }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="fixed rounded-2xl border-2 border-[#7DE2FF] pointer-events-none"
            style={{
              boxShadow:
                '0 0 0 3px rgba(195, 180, 238, 0.38), 0 0 32px 4px rgba(34, 227, 255, 0.35)',
            }}
          >
            {/* Floating Interactive Zone Indicator Tag */}
            <div className="absolute -top-3.5 left-4 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#273668] via-[#4E458E] to-[#2B5C8F] text-white text-[10px] font-bold tracking-wider uppercase shadow-md flex items-center gap-1.5 border border-[#7DE2FF]/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7DE2FF] animate-pulse" />
              <span>Interactive · Try It Here</span>
            </div>
          </motion.div>
        </>
      ) : (
        <div
          onClick={closeTour}
          className="fixed inset-0 bg-[#0F1631]/50 pointer-events-auto transition-opacity"
        />
      )}

      {/* Sleek Interactive Guide Popover */}
      <motion.div
        layout
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className={`pointer-events-auto fixed rounded-3xl border border-[#7D8CE0]/40 bg-white/97 backdrop-blur-xl text-[#18203B] shadow-[0_28px_72px_-16px_rgba(15,22,49,0.55)] overflow-hidden ${
          isMobileViewport
            ? 'left-3 right-3 bottom-[82px] max-h-[62vh] overflow-y-auto'
            : ''
        }`}
        style={isMobileViewport ? undefined : desktopPopoverStyle}
      >
        {/* Top Smooth Animated Progress Bar */}
        <div className="h-1.5 w-full bg-[#EBF3FC]">
          <div
            className="h-full bg-gradient-to-r from-[#22D3EE] via-[#4E458E] to-[#F4A684] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          {/* Header: Step Badge + Live Completion State + Close */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EFEAF9] border border-[#C3B4EE]/60 text-[11px] font-semibold text-[#4E458E]">
                {activeStep.icon}
                <span>{activeStep.badge}</span>
              </div>

              {isStepDone && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E3F5EE] border border-[#96D7BE] text-[10px] font-bold text-[#1E6B52]">
                  <Check className="w-3 h-3" />
                  <span>Tried Live</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-mono tabular-nums font-semibold text-[#566085]">
                {stepIndex + 1} / {PUBLIC_TOUR_STEPS.length}
              </span>
              <button
                type="button"
                onClick={closeTour}
                aria-label="Close Website Tour Guide"
                className="min-h-[36px] min-w-[36px] rounded-full bg-[#EBF3FC] hover:bg-[#DCEBF9] text-[#18203B] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Step Title, Explanation & Interactive Prompt */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-2"
            >
              <h3 className="font-syne text-base sm:text-lg font-bold text-[#18203B] leading-snug">
                {activeStep.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#404A6E] leading-relaxed">
                {activeStep.description}
              </p>

              {/* Interactive Action Prompt + Live Try-It Control */}
              <div className="rounded-2xl bg-[#F4F8FE] border border-[#9CC8EC]/50 p-3 space-y-2.5">
                <p className="text-[11px] text-[#2B5C8F] font-semibold leading-snug">
                  {activeStep.actionPrompt}
                </p>

                {activeStep.id === 'home-hold-actions' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <HoldToActionButton
                      variant="reserve"
                      size="xs"
                      label={practiceHoldCount > 0 ? 'Practice Hold Again' : 'Practice Hold (0.6s)'}
                      holdingLabel="Hold Complete..."
                      onTrigger={() => {
                        setPracticeHoldCount((c) => c + 1);
                        markStepCompleted(activeStep.id, 'Safety Hold mastered! Real booking & call buttons work just like this.');
                        showToast('Hold Mastered', 'You completed the 0.6s safety hold!', 'success');
                      }}
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={runStepInteractiveDemo}
                    className="btn-effect-shimmer min-h-[36px] px-3.5 py-1.5 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>
                      {activeStep.id === 'overview-nav' && 'Highlight Top Menu'}
                      {activeStep.id === 'hero-3d-pavilion' && 'Switch 3D Neon Mood & Rig'}
                      {activeStep.id === 'services-filters' && 'Try Filtering Mega Tents'}
                      {activeStep.id === 'services-card-inspect' && 'Open Package Specs & Photos'}
                      {activeStep.id === 'instant-quote' && 'Jump to Quote Sliders'}
                      {activeStep.id === 'booking-date-availability' && `Verify Today (${todayStr})`}
                      {activeStep.id === 'track-booking' && 'Focus Lookup Search'}
                      {activeStep.id === 'schedule-calendar' && `Select Today (${todayStr})`}
                    </span>
                  </button>
                )}

                {demoFeedback && (
                  <p className="text-[11px] font-semibold text-[#1E6B52] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{demoFeedback}</span>
                  </p>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Clickable Step Stepper Chips */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
            {PUBLIC_TOUR_STEPS.map((s, idx) => {
              const isCurrent = idx === stepIndex;
              const isTried = completedStepIds.has(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1 ${
                    isCurrent
                      ? 'bg-gradient-to-r from-[#273668] to-[#4E458E] text-white'
                      : isTried
                      ? 'bg-[#E3F5EE] text-[#1E6B52] hover:bg-[#D1EFE2]'
                      : 'bg-[#F3F6FC] text-[#566085] hover:bg-[#E5ECF9] hover:text-[#18203B]'
                  }`}
                >
                  {isTried && !isCurrent && <Check className="w-2.5 h-2.5" />}
                  <span>{idx + 1}. {s.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#5C6CA8]/14">
            <div>
              {!isFirst ? (
                <button
                  type="button"
                  onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                  className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#F3F6FC] hover:bg-[#E5ECF9] text-[#18203B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={closeTour}
                  className="min-h-[40px] px-3 py-2 rounded-full text-[#566085] hover:text-[#18203B] text-xs font-medium cursor-pointer"
                >
                  Skip Tour
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isLast ? (
                <button
                  type="button"
                  onClick={() => setStepIndex((prev) => Math.min(PUBLIC_TOUR_STEPS.length - 1, prev + 1))}
                  className="tactile-pill-btn min-h-[40px] px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      closeTour();
                      openBookingModal({ date: todayStr });
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#EFEAF9] border border-[#C3B4EE]/60 text-[#4E458E] hover:bg-[#E4DCF9] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeTour}
                    className="tactile-pill-btn min-h-[40px] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Finish Tour</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
