import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Page } from '../types';
import { SblLogo } from './SblLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { HoldToActionButton } from './HoldToActionButton';
import { openWebsiteTour } from './WebsiteTourGuide';
import {
  Calendar,
  Phone,
  Menu,
  X,
  Lock,
  ChevronRight,
  ShieldCheck,
  Crown,
  Search,
  Sparkles,
  Compass,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    currentPage,
    setCurrentPage,
    openBookingModal,
    isAdminLoggedIn,
    currentAdminUser,
    openSplashScreen,
    openSearch,
  } = useApp();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const primaryNav: { id: Page; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'services', label: 'Services' },
    { id: 'stage-planner', label: '3D Studio' },
    { id: 'gallery', label: 'Portfolio' },
    { id: 'calendar', label: 'Schedule' },
    { id: 'contact', label: 'Contact' },
  ];

  const mobileAllLinks: { id: Page; label: string }[] = [
    ...primaryNav,
    { id: 'lookup', label: 'Track Booking' },
    { id: 'about', label: 'About SBL' },
    { id: 'testimonials', label: 'Client Reviews' },
    { id: 'admin', label: isAdminLoggedIn ? 'Admin Console' : 'Staff Portal' },
  ];

  const handleNav = (page: Page) => {
    setCurrentPage(page);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      id="main-navbar"
      style={{
        paddingTop: isScrolled
          ? 'calc(0.875rem + env(safe-area-inset-top, 0px))'
          : 'calc(1rem + env(safe-area-inset-top, 0px))',
      }}
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#EBF3FC]/90 backdrop-blur-xl border-b border-[#5C6CA8]/18 pb-3.5 shadow-[0_8px_30px_-16px_rgba(56,72,128,0.22)]'
          : 'bg-[#EBF3FC]/72 backdrop-blur-md border-b border-[#5C6CA8]/12 pb-4'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            id="brand-logo-btn"
            onClick={() => handleNav('home')}
            className="flex items-center text-left focus:outline-hidden cursor-pointer min-w-0 shrink whitespace-nowrap"
          >
            <SblLogo size="sm" animated={true} tagline="We Design Your Dream" />
          </button>

          {/* Zone 2: Clean Single-Line Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {primaryNav.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleNav(item.id)}
                  className={`relative py-1 text-[13px] tracking-wide whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'text-[#4E458E] font-semibold'
                      : 'text-[#566085] hover:text-[#18203B]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-1 h-[2px] bg-gradient-to-r from-[#7EB3E6] via-[#8D7AD8] to-[#F4A684] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Utility + Primary CTA */}
          <div className="hidden lg:flex items-center gap-3.5 shrink-0">
            <PWAInstallButton variant="compact" />

            {currentPage !== 'admin' && (
              <button
                id="nav-tour-guide-btn"
                type="button"
                onClick={() => openWebsiteTour(0)}
                title="Guided Tour: How Services & Booking Work"
                className="btn-effect-magnetic-outline inline-flex items-center gap-1.5 text-xs px-3.5 py-2 cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5 text-[#4E458E]" />
                <span className="xl:hidden">Tour</span>
                <span className="hidden xl:inline">Tour Guide</span>
              </button>
            )}

            <button
              id="nav-search-trigger-btn"
              onClick={() => openSearch()}
              title="Search Equipment & Setups (Ctrl+K)"
              className="btn-effect-magnetic-outline inline-flex items-center gap-1.5 text-xs px-3.5 py-2 cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 text-[#4E458E]" />
              <span className="hidden xl:inline">Search</span>
            </button>

            <button
              id="nav-admin-btn"
              onClick={() => handleNav('admin')}
              title={isAdminLoggedIn ? `Logged in as ${currentAdminUser?.name}` : 'Staff & Admin Portal'}
              className={`inline-flex items-center gap-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap px-2.5 py-1.5 rounded-full ${
                currentPage === 'admin'
                  ? 'text-[#4E458E] font-semibold bg-[#E4DCF9]/75'
                  : 'text-[#566085] hover:text-[#18203B]'
              }`}
            >
              {isAdminLoggedIn ? (
                currentAdminUser?.isMajorAdmin ? (
                  <Crown className="w-3.5 h-3.5 text-[#C45E37]" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4E458E]" />
                )
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              <span>{isAdminLoggedIn ? 'Console' : 'Admin'}</span>
            </button>

            <HoldToActionButton
              id="nav-book-now-btn"
              variant="reserve"
              size="sm"
              label="Hold to Reserve"
              holdingLabel="Opening"
              onTrigger={() => openBookingModal()}
              className={
                currentPage === 'booking' ? 'ring-2 ring-[#4E458E]/35 ring-offset-2 ring-offset-[#EBF3FC]' : ''
              }
            />
          </div>

          {/* Mobile Controls (>=44px touch targets) */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <button
              id="mobile-search-btn"
              onClick={() => openSearch()}
              className="btn-effect-glass-3d min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 text-[#18203B] cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="btn-effect-glass-3d min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 text-[#18203B] cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-b border-[#5C6CA8]/20 bg-[#F4F7FE]/95 backdrop-blur-xl px-6 pt-4 pb-8 space-y-4 max-h-[85vh] overflow-y-auto shadow-xl">
          <div className="divide-y divide-[#5C6CA8]/12">
            {mobileAllLinks.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  id={`mobile-nav-${item.id}`}
                  onClick={() => handleNav(item.id)}
                  className={`w-full py-3.5 text-left text-sm flex items-center justify-between cursor-pointer transition-colors ${
                    isActive ? 'text-[#4E458E] font-semibold' : 'text-[#18203B] hover:text-[#4E458E]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#566085]" />
                </button>
              );
            })}

            {currentPage !== 'admin' && (
              <button
                id="mobile-nav-tour-guide"
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openWebsiteTour(0);
                }}
                className="w-full py-3.5 text-left text-sm font-semibold text-[#4E458E] hover:text-[#18203B] flex items-center justify-between cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#4E458E]" />
                  Website Tour Guide
                </span>
                <ChevronRight className="w-4 h-4 text-[#566085]" />
              </button>
            )}

            <button
              id="mobile-nav-splash"
              onClick={() => {
                setIsMobileMenuOpen(false);
                openSplashScreen();
              }}
              className="w-full py-3.5 text-left text-sm text-[#566085] hover:text-[#18203B] flex items-center justify-between cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C45E37]" />
                SBL Intro Showcase
              </span>
              <ChevronRight className="w-4 h-4 text-[#566085]" />
            </button>
          </div>

          <div className="pt-2 space-y-3">
            <PWAInstallButton variant="drawer" />

            <HoldToActionButton
              variant="call"
              fullWidth
              size="md"
              label="Hold to Call · +256 752 420 911"
              holdingLabel="Dialing"
              href="tel:+256752420911"
            />

            <HoldToActionButton
              variant="reserve"
              fullWidth
              size="md"
              label="Hold to Reserve Event"
              holdingLabel="Opening"
              onTrigger={() => {
                setIsMobileMenuOpen(false);
                openBookingModal();
              }}
            />
          </div>
        </div>
      )}
    </header>
  );
};
