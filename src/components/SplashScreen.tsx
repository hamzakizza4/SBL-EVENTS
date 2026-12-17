import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { COMPANY_CONTACT_INFO } from '../data/mockData';
import { SblLogo } from './SblLogo';
import sblWeddingSplashImg from '../assets/images/sbl_wedding_splash_1788000507920.jpg';
import {
  ArrowRight,
  Calendar,
  Phone,
  Film,
  ExternalLink,
  X,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

export const SplashScreen: React.FC = () => {
  const { isSplashScreenOpen, closeSplashScreen, openBookingModal } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const autoCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isSplashScreenOpen) {
      setIsPaused(false);
      return;
    }

    if (isPaused) {
      if (autoCloseTimerRef.current) {
        clearTimeout(autoCloseTimerRef.current);
        autoCloseTimerRef.current = null;
      }
      return;
    }

    autoCloseTimerRef.current = setTimeout(() => {
      closeSplashScreen();
    }, 3800);

    return () => {
      if (autoCloseTimerRef.current) {
        clearTimeout(autoCloseTimerRef.current);
        autoCloseTimerRef.current = null;
      }
    };
  }, [isSplashScreenOpen, isPaused, closeSplashScreen]);

  useEffect(() => {
    if (!isSplashScreenOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        closeSplashScreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSplashScreenOpen, closeSplashScreen]);

  const handleEnterApp = () => closeSplashScreen();

  const handleBookNow = () => {
    closeSplashScreen();
    openBookingModal();
  };

  return (
    <AnimatePresence>
      {isSplashScreenOpen && (
        <motion.div
          id="sbl-splash-screen"
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to SBL Events"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={handleEnterApp}
          className="fixed inset-0 z-[100] flex flex-col justify-between overflow-y-auto overflow-x-clip overscroll-contain bg-[#EBF3FC] text-[#18203B] select-none"
        >
          {/* Atmospheric Backdrop with Powder Blue, Soft Lavender & Sunset Peach Veil */}
          <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
            <motion.img
              initial={prefersReducedMotion ? false : { scale: 1.06, opacity: 0.3 }}
              animate={{ scale: 1, opacity: 0.42 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              src={sblWeddingSplashImg}
              alt="SBL Events Uganda Production"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#EBF3FC]/82 via-[#EFEAF9]/84 to-[#FCE4D8]/78" />

            {/* Soft Floating Ambient Orbs (Compositor-only transforms) */}
            {!prefersReducedMotion && (
              <>
                <motion.div
                  animate={{ x: [0, 18, 0], y: [0, -14, 0] }}
                  transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-20 -left-16 w-80 h-80 rounded-full bg-[#9CC8EC]/45 blur-3xl"
                />
                <motion.div
                  animate={{ x: [0, -20, 0], y: [0, 16, 0] }}
                  transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-1/4 -right-20 w-96 h-96 rounded-full bg-[#C3B4EE]/40 blur-3xl"
                />
                <motion.div
                  animate={{ x: [0, 14, 0], y: [0, 12, 0] }}
                  transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-[#F7B89B]/40 blur-3xl"
                />
              </>
            )}
          </div>

          {/* Minimal Top Bar */}
          <header
            onClick={(e) => e.stopPropagation()}
            style={{ paddingTop: 'calc(1.25rem + env(safe-area-inset-top, 0px))' }}
            className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-10 sm:pt-7 flex items-center justify-between gap-4 shrink-0"
          >
            <SblLogo size="md" />

            <div className="flex items-center gap-3">
              <a
                href="https://vm.tiktok.com/ZS9BfEAJpnj3Y-51DZa/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#4E458E] hover:text-[#18203B] transition-colors font-medium px-3 py-1.5 rounded-full bg-white/60 border border-[#5C6CA8]/18"
              >
                <Film className="w-3.5 h-3.5" />
                <span>@sblofficial92</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <button
                type="button"
                id="splash-skip-btn"
                onClick={handleEnterApp}
                className="btn-effect-magnetic-outline px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Skip</span>
                <X className="w-3.5 h-3.5 text-[#566085]" />
              </button>
            </div>
          </header>

          {/* Architectural Frosted Glass Welcome Card */}
          <main className="relative z-10 w-full max-w-2xl mx-auto px-4 sm:px-6 py-8 my-auto flex items-center justify-center">
            <motion.div
              onClick={(e) => e.stopPropagation()}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocusCapture={() => setIsPaused(true)}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: prefersReducedMotion ? 0.15 : 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="luxury-glass-showcase w-full rounded-[32px] p-7 sm:p-11 text-center space-y-6 relative overflow-hidden"
            >
              {/* Soft Inner Sunset Peach Highlight */}
              <div
                className="absolute inset-x-0 top-0 h-32 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 80% at 50% 0%, rgba(247, 184, 155, 0.34), transparent 75%)',
                }}
              />

              {/* Centered Orbital Emblem */}
              <div className="relative flex items-center justify-center pt-1">
                <div className="relative flex items-center justify-center w-24 h-24">
                  {!prefersReducedMotion && (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                        className="absolute inset-0 rounded-full border border-dashed border-[#8D7AD8]/45"
                      />
                      <motion.div
                        animate={{ rotate: -360 }}
                        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                        className="absolute -inset-2 rounded-full border border-[#F4A684]/45"
                      />
                    </>
                  )}
                  <div className="relative z-10 p-1.5 rounded-2xl bg-[#080A10] shadow-lg shadow-[#4E458E]/25 border border-[#7D8CE0]/40">
                    <SblLogo size="lg" showText={false} />
                  </div>
                </div>
              </div>

              {/* Typography Block */}
              <div className="space-y-3 relative z-10">
                <p className="text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#4E458E] font-bold">
                  We Design Your Dream · Masaka &amp; Uganda
                </p>

                <h1 className="font-syne text-3xl sm:text-5xl font-extrabold text-[#18203B] tracking-[-0.03em] leading-[1.04]">
                  Your Event Stage,{' '}
                  <span className="bg-gradient-to-r from-[#2B5C8F] via-[#5B48A3] to-[#C45E37] bg-clip-text text-transparent">
                    Perfected
                  </span>
                </h1>

                <p className="text-sm sm:text-base text-[#364063] max-w-md mx-auto leading-relaxed">
                  Clear-span marquees, curved LED screens, concert sound, and tailored staging ready to reserve in seconds.
                </p>
              </div>

              {/* Dual Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1 relative z-10">
                <button
                  type="button"
                  id="splash-enter-experience-btn"
                  onClick={handleEnterApp}
                  className="tactile-pill-btn w-full sm:flex-1 py-3.5 px-7 text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Enter Website</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  id="splash-book-now-btn"
                  onClick={handleBookNow}
                  className="btn-effect-peach w-full sm:w-auto py-3.5 px-6 text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#B55432]" />
                  <span>Book Your Event</span>
                </button>
              </div>
            </motion.div>
          </main>

          {/* Clean Contact Footer (No Progress Bar / No Countdown) */}
          <footer
            onClick={(e) => e.stopPropagation()}
            style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
            className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-10 pt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4C567A] shrink-0"
          >
            <a
              href={`tel:${COMPANY_CONTACT_INFO.phone}`}
              className="hover:text-[#18203B] transition-colors inline-flex items-center gap-1.5 font-semibold"
            >
              <Phone className="w-3.5 h-3.5 text-[#4E458E]" />
              <span>+256 752 420 911</span>
            </a>

            <span className="text-[11px] font-medium text-[#566085]">
              Tap anywhere or press Enter to continue
            </span>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
