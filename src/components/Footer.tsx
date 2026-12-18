import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Page } from '../types';
import { COMPANY_CONTACT_INFO } from '../data/mockData';
import { SblLogo } from './SblLogo';
import { ParallaxTiltCard } from './DepthParallaxLayers';
import { PWAInstallButton } from './PWAInstallButton';
import { HoldToActionButton } from './HoldToActionButton';
import { openWebsiteTour } from './WebsiteTourGuide';
import {
  Phone,
  Mail,
  Send,
  ChevronUp,
  Film,
  MessageCircle,
  Lock,
  Sparkles,
  Home,
  Layers,
  Box,
  Camera,
  Calendar,
  BookOpen,
  Star,
  MessageSquare,
  ArrowUpRight,
  Search,
  Compass,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { currentPage, setCurrentPage, addCallbackRequest, openSplashScreen } = useApp();
  const [quickPhone, setQuickPhone] = useState('');
  const [quickName, setQuickName] = useState('');

  const handleQuickCallRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPhone.trim()) return;

    addCallbackRequest({
      clientName: quickName.trim() || 'Website Visitor',
      phone: quickPhone.trim(),
      eventInterest: 'Quick Callback from Footer',
      preferredTime: 'As soon as possible',
      notes: 'Submitted via footer quick dispatch bar.',
    });

    setQuickPhone('');
    setQuickName('');
  };

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks: {
    id: Page;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accentBg: string;
  }[] = [
    {
      id: 'home',
      title: 'Home',
      subtitle: 'Stage & Pavilion Overview',
      icon: <Home className="w-4 h-4 text-[#2B5C8F]" />,
      accentBg: 'bg-gradient-to-br from-[#DCEBF9] to-[#C6DFF8] border-[#9CC8EC]/60',
    },
    {
      id: 'services',
      title: 'Services',
      subtitle: 'Equipment & Rental Fleet',
      icon: <Layers className="w-4 h-4 text-[#4E458E]" />,
      accentBg: 'bg-gradient-to-br from-[#EFEAF9] to-[#DDD4F7] border-[#C3B4EE]/60',
    },
    {
      id: 'stage-planner',
      title: '3D Studio',
      subtitle: 'Interactive Stage Builder',
      icon: <Box className="w-4 h-4 text-[#B55432]" />,
      accentBg: 'bg-gradient-to-br from-[#FCE4D8] to-[#FAD0BC] border-[#F7B89B]/65',
    },
    {
      id: 'gallery',
      title: 'Portfolio',
      subtitle: 'Real Events Completed',
      icon: <Camera className="w-4 h-4 text-[#2B5C8F]" />,
      accentBg: 'bg-gradient-to-br from-[#DCEBF9] to-[#C6DFF8] border-[#9CC8EC]/60',
    },
    {
      id: 'calendar',
      title: 'Schedule',
      subtitle: 'Live Event Availability',
      icon: <Calendar className="w-4 h-4 text-[#4E458E]" />,
      accentBg: 'bg-gradient-to-br from-[#EFEAF9] to-[#DDD4F7] border-[#C3B4EE]/60',
    },
    {
      id: 'about',
      title: 'About SBL',
      subtitle: 'Our Story & Craft',
      icon: <BookOpen className="w-4 h-4 text-[#B55432]" />,
      accentBg: 'bg-gradient-to-br from-[#FCE4D8] to-[#FAD0BC] border-[#F7B89B]/65',
    },
    {
      id: 'testimonials',
      title: 'Reviews',
      subtitle: 'Verified Client Voices',
      icon: <Star className="w-4 h-4 text-[#B55432]" />,
      accentBg: 'bg-gradient-to-br from-[#FCE4D8] to-[#FAD0BC] border-[#F7B89B]/65',
    },
    {
      id: 'contact',
      title: 'Contact',
      subtitle: 'Direct Production Desk',
      icon: <MessageSquare className="w-4 h-4 text-[#2B5C8F]" />,
      accentBg: 'bg-gradient-to-br from-[#DCEBF9] to-[#C6DFF8] border-[#9CC8EC]/60',
    },
    {
      id: 'lookup',
      title: 'Track Booking',
      subtitle: 'Check Reference & Status',
      icon: <Search className="w-4 h-4 text-[#4E458E]" />,
      accentBg: 'bg-gradient-to-br from-[#EFEAF9] to-[#DDD4F7] border-[#C3B4EE]/60',
    },
  ];

  return (
    <footer
      id="main-footer"
      className="w-full overflow-x-clip bg-gradient-to-b from-[#E5EFFA] via-[#EBE6F9] to-[#F7EAE4] text-[#18203B] border-t border-[#5C6CA8]/18 relative"
    >
      {/* Top Dispatch Callback Strip */}
      <div className="border-b border-[#5C6CA8]/14 bg-white/60 backdrop-blur-md py-8 px-6 sm:px-10 lg:px-14">
        <div className="max-w-[1320px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-center lg:text-left">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#5B48A3] font-semibold">
              Direct Production Dispatch · Masaka &amp; Lwengo
            </p>
            <h4 className="font-display text-xl sm:text-2xl font-bold text-[#18203B] tracking-[-0.025em] mt-1">
              Request an Immediate Production Callback
            </h4>
            <p className="text-xs text-[#566085] mt-1">
              Reservation Hotline: <span className="text-[#18203B] font-mono font-semibold">+256 752 420 911</span>
            </p>
          </div>

          <form
            onSubmit={handleQuickCallRequest}
            className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full lg:w-auto max-w-xl min-w-0"
          >
            <input
              type="text"
              placeholder="Your name"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              className="px-4 py-2.5 rounded-full bg-white text-[#18203B] placeholder-[#566085]/75 border border-[#5C6CA8]/22 text-xs focus:outline-hidden focus:border-[#7B6AD2] flex-1 min-w-0 sm:min-w-[130px]"
            />
            <input
              type="tel"
              placeholder="Phone number"
              value={quickPhone}
              onChange={(e) => setQuickPhone(e.target.value)}
              required
              className="px-4 py-2.5 rounded-full bg-white text-[#18203B] placeholder-[#566085]/75 border border-[#5C6CA8]/22 text-xs focus:outline-hidden focus:border-[#7B6AD2] flex-1 min-w-0 sm:min-w-[150px]"
            />
            <button
              type="submit"
              className="btn-effect-shimmer w-full sm:w-auto px-6 py-2.5 text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Request Call</span>
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Body */}
      <div className="max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-14 py-14 lg:py-16">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-10 border-b border-[#5C6CA8]/14">
          <SblLogo size="lg" animated={true} tagline="We Design Your Dream" />

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
            <HoldToActionButton
              variant="whatsapp"
              size="sm"
              label="Hold for WhatsApp"
              holdingLabel="Opening"
              href={COMPANY_CONTACT_INFO.whatsappUrl}
              external
            />

            <a
              href={COMPANY_CONTACT_INFO.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-effect-magnetic-outline px-4 py-2 inline-flex items-center gap-1.5"
            >
              <Film className="w-3.5 h-3.5 text-[#5B48A3]" />
              <span>TikTok</span>
            </a>

            <a
              href={`mailto:${COMPANY_CONTACT_INFO.email}?subject=SBL%20Events%20Inquiry`}
              className="btn-effect-magnetic-outline px-4 py-2 inline-flex items-center gap-1.5 font-mono max-w-full"
            >
              <Mail className="w-3.5 h-3.5 text-[#B55432] shrink-0" />
              <span className="truncate">{COMPANY_CONTACT_INFO.email}</span>
            </a>

            <HoldToActionButton
              variant="call"
              size="sm"
              label="Hold to Call · 0752 420 911"
              holdingLabel="Dialing"
              href={`tel:${COMPANY_CONTACT_INFO.primaryPhone}`}
            />

            <PWAInstallButton variant="footer" />
          </div>
        </div>

        {/* 3D Interactive Navigation Cards Grid - Strictly 2 cards per row */}
        <div className="py-10 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#4E458E] font-bold">
              Explore SBL Events
            </p>
            <span className="text-[11px] text-[#566085] hidden sm:inline">
              Interactive 3D Quick Navigation
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {navLinks.map((link) => {
              const isActive = currentPage === link.id;
              return (
                <ParallaxTiltCard
                  key={link.id}
                  maxTiltDeg={7}
                  onClick={() => navigateTo(link.id)}
                  className={`nav-card-3d group p-4 sm:p-5 text-left cursor-pointer ${
                    isActive ? 'nav-card-3d-active' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigateTo(link.id);
                    }}
                    className="w-full flex items-center justify-between gap-3.5 text-left cursor-pointer focus:outline-hidden"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-[0_4px_0_rgba(92,108,168,0.18),0_8px_16px_-6px_rgba(48,64,120,0.2)] transition-transform duration-200 group-hover:scale-105 ${link.accentBg}`}
                        style={{ transform: 'translateZ(20px)' }}
                      >
                        {link.icon}
                      </div>
                      <div className="min-w-0" style={{ transform: 'translateZ(14px)' }}>
                        <span className="font-display text-sm sm:text-base font-bold text-[#18203B] group-hover:text-[#4E458E] transition-colors block truncate">
                          {link.title}
                        </span>
                        <span className="text-[11px] sm:text-xs text-[#566085] block truncate mt-0.5">
                          {link.subtitle}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-all duration-200 ${
                        isActive
                          ? 'bg-[#4E458E] text-white border-[#4E458E] shadow-sm'
                          : 'bg-white/90 text-[#4E458E] border-[#5C6CA8]/20 group-hover:bg-[#4E458E] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                      }`}
                      style={{ transform: 'translateZ(16px)' }}
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                </ParallaxTiltCard>
              );
            })}
          </div>
        </div>

        {/* Scroll To Top & Capabilities Note */}
        <div className="flex flex-col items-center justify-center pt-4 text-center space-y-5">
          <button
            onClick={scrollToTop}
            title="Back to Top"
            className="btn-effect-glass-3d w-12 h-12 flex items-center justify-center cursor-pointer"
          >
            <ChevronUp className="w-5 h-5 text-[#4E458E]" />
          </button>

          <p className="text-xs text-[#566085] max-w-xl leading-relaxed">
            European Clear-Span Mega Marquees · Concert Box Truss Stages · P2.6 Curved LED Walls · Line Array Audio · Luxury Mobile Restrooms · B2B Sub-Hiring
          </p>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-[#5C6CA8]/14 py-5 px-6 sm:px-10 lg:px-14 text-xs text-[#566085]">
        <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span>© {new Date().getFullYear()} SBL Events Uganda. All rights reserved.</span>
            <span className="hidden md:inline">·</span>
            <span className="hidden md:inline">{COMPANY_CONTACT_INFO.address}</span>
          </div>

          <div className="flex items-center gap-5 text-[11px] flex-wrap justify-center">
            {currentPage !== 'admin' && (
              <button
                type="button"
                onClick={() => openWebsiteTour(0)}
                className="text-[#4E458E] hover:text-[#18203B] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Website Tour Guide</span>
              </button>
            )}
            <button
              onClick={() => openSplashScreen()}
              className="text-[#566085] hover:text-[#4E458E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C45E37]" />
              <span>Intro Showcase</span>
            </button>
            <button
              onClick={() => navigateTo('admin')}
              className="text-[#566085] hover:text-[#4E458E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>Staff Portal</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
