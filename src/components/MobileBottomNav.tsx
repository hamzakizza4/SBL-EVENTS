import React from 'react';
import { useApp } from '../context/AppContext';
import { Page } from '../types';
import {
  Sparkles,
  Calendar,
  Layers,
  Lock,
  ShieldCheck,
  Crown,
  Flame,
} from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const {
    currentPage,
    setCurrentPage,
    openBookingModal,
    isAdminLoggedIn,
    currentAdminUser,
    isSearchOpen,
  } = useApp();

  if (isSearchOpen) {
    return null;
  }

  const handleNav = (page: Page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      id="mobile-bottom-nav-dock"
      aria-label="Mobile Navigation Dock"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-2.5 pt-1 pointer-events-none"
      style={{ paddingBottom: 'calc(0.45rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="max-w-md w-full mx-auto pointer-events-auto bg-gradient-to-b from-white/95 to-[#EBF3FC]/95 backdrop-blur-xl border border-[#5C6CA8]/25 rounded-[24px] p-1 shadow-[0_4px_0_rgba(124,138,194,0.24),0_20px_44px_-12px_rgba(36,52,102,0.34)] flex items-center justify-between gap-1">
        <button
          id="mobile-dock-home"
          onClick={() => handleNav('home')}
          className={`flex-1 min-w-0 min-h-[44px] py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            currentPage === 'home'
              ? 'dock-3d-key dock-3d-key-active text-[#4E458E] font-bold'
              : 'dock-3d-key text-[#566085] hover:text-[#18203B]'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="text-[10px] leading-tight whitespace-nowrap truncate">Home</span>
        </button>

        <button
          id="mobile-dock-services"
          onClick={() => handleNav('services')}
          className={`flex-1 min-w-0 min-h-[44px] py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            currentPage === 'services'
              ? 'dock-3d-key dock-3d-key-active text-[#4E458E] font-bold'
              : 'dock-3d-key text-[#566085] hover:text-[#18203B]'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span className="text-[10px] leading-tight whitespace-nowrap truncate">Services</span>
        </button>

        <button
          id="mobile-dock-book-now"
          onClick={() => openBookingModal()}
          className={`relative -translate-y-0.5 min-h-[44px] px-4 py-1.5 rounded-2xl bg-gradient-to-br from-[#273668] via-[#4E458E] to-[#37669C] text-white border border-white/30 shadow-[0_4px_0_#201E4E,0_10px_20px_-4px_rgba(78,69,142,0.52)] active:translate-y-0.5 active:shadow-[0_2px_0_#201E4E] transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer shrink-0 ${
            currentPage === 'booking' ? 'ring-2 ring-[#F7B89B]' : ''
          }`}
          title="Open Full Booking Page"
        >
          <Flame className="w-4 h-4 text-[#FCD6C4]" />
          <span className="text-[10px] font-bold leading-none whitespace-nowrap">Book</span>
        </button>

        <button
          id="mobile-dock-availability"
          onClick={() => handleNav('calendar')}
          className={`flex-1 min-w-0 min-h-[44px] py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            currentPage === 'calendar'
              ? 'dock-3d-key dock-3d-key-active text-[#4E458E] font-bold'
              : 'dock-3d-key text-[#566085] hover:text-[#18203B]'
          }`}
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span className="text-[10px] leading-tight whitespace-nowrap truncate">Dates</span>
        </button>

        <button
          id="mobile-dock-admin"
          onClick={() => handleNav('admin')}
          className={`flex-1 min-w-0 min-h-[44px] py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            currentPage === 'admin'
              ? 'dock-3d-key dock-3d-key-active text-[#4E458E] font-bold'
              : 'dock-3d-key text-[#566085] hover:text-[#18203B]'
          }`}
        >
          {isAdminLoggedIn ? (
            currentAdminUser?.isMajorAdmin ? (
              <Crown className="w-4 h-4 text-[#C45E37] shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-[#4E458E] shrink-0" />
            )
          ) : (
            <Lock className="w-4 h-4 shrink-0" />
          )}
          <span className="text-[10px] leading-tight whitespace-nowrap truncate">Admin</span>
        </button>
      </div>
    </nav>
  );
};
