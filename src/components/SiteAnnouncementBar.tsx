import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { COMPANY_CONTACT_INFO } from '../data/mockData';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { Sparkles, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const SiteAnnouncementBar: React.FC = () => {
  const { announcement, openBookingModal, setCurrentPage } = useApp();
  const isOnline = useOnlineStatus();
  const [isDismissed, setIsDismissed] = useState(false);

  React.useEffect(() => {
    setIsDismissed(false);
  }, [announcement?.message, announcement?.enabled, announcement?.badge]);

  if (!announcement || !announcement.enabled || !announcement.message?.trim() || isDismissed) {
    return null;
  }

  const handleActionClick = () => {
    switch (announcement.actionType) {
      case 'booking':
        openBookingModal();
        break;
      case 'whatsapp': {
        const anchor = document.createElement('a');
        anchor.href = COMPANY_CONTACT_INFO.whatsappUrl;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.click();
        break;
      }
      case 'phone':
        window.location.href = `tel:${COMPANY_CONTACT_INFO.phone}`;
        break;
      case 'calendar':
        setCurrentPage('calendar');
        break;
      case 'gallery':
        setCurrentPage('gallery');
        break;
      default:
        openBookingModal();
        break;
    }
  };

  return (
    <AnimatePresence>
      <motion.aside
        aria-label="Site Announcement"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className={`relative z-30 ${
          isOnline
            ? 'mt-[calc(66px+env(safe-area-inset-top,0px))] sm:mt-[calc(72px+env(safe-area-inset-top,0px))]'
            : 'mt-0'
        } bg-gradient-to-r from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8]/80 border-b border-[#5C6CA8]/18 text-[#18203B] overflow-hidden`}
      >
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex-1 flex flex-wrap items-center gap-2.5 min-w-0">
            {announcement.badge && (
              <span className="inline-flex items-center gap-1.5 text-[#4E458E] font-semibold text-[11px] uppercase tracking-[0.14em] shrink-0">
                <Sparkles className="w-3 h-3 text-[#B55432]" />
                <span>{announcement.badge}</span>
              </span>
            )}
            <p className="text-[#566085] font-medium leading-tight">{announcement.message}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {announcement.actionText && (
              <button
                type="button"
                onClick={handleActionClick}
                className="btn-effect-peach px-3.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>{announcement.actionText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsDismissed(true)}
              aria-label="Dismiss announcement"
              className="p-1.5 rounded-lg text-[#566085] hover:text-[#18203B] hover:bg-white/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};
