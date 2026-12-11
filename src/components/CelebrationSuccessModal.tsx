import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  X,
  Sparkles,
  MessageCircle,
  Phone,
  Calendar,
  MapPin,
  Users,
  Copy,
  CheckCheck,
  Layers,
  ArrowRight,
  ShieldCheck,
  Mail,
  ChevronLeft,
} from 'lucide-react';
import { COMPANY_CONTACT_INFO } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { Summary3DPreview } from './Summary3DPreview';

interface CelebrationSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: {
    referenceNumber: string;
    clientName: string;
    phone: string;
    eventType: string;
    eventDate: string;
    location: string;
    durationDays?: number;
    guestCount?: number;
    selectedServices?: string[];
  } | null;
  onNavigateHome?: () => void;
}

export const CelebrationSuccessModal: React.FC<CelebrationSuccessModalProps> = ({
  isOpen,
  onClose,
  booking,
  onNavigateHome,
}) => {
  const { triggerMockEmailConfirmation } = useApp();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    try {
      const count = 180;
      const defaults = {
        origin: { y: 0.7 },
        zIndex: 9999,
      };

      const fire = (particleRatio: number, opts: confetti.Options) => {
        confetti({
          ...defaults,
          ...opts,
          particleCount: Math.floor(count * particleRatio),
        });
      };

      fire(0.25, { spread: 26, startVelocity: 55, colors: ['#9CC8EC', '#C3B4EE', '#F7B89B'] });
      fire(0.2, { spread: 60, colors: ['#9CC8EC', '#4E458E', '#FFFFFF'] });
      fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8, colors: ['#C3B4EE', '#F7B89B', '#EBF3FC'] });
      fire(0.2, { spread: 120, startVelocity: 35, colors: ['#F7B89B', '#9CC8EC'] });
    } catch {
      // ignore
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !booking) return null;

  const handleCopyRef = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(booking.referenceNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello SBL Events Uganda! I just submitted a booking inquiry.\n\n*Reference:* ${booking.referenceNumber}\n*Name:* ${booking.clientName}\n*Event:* ${booking.eventType}\n*Date:* ${booking.eventDate}\n*Location:* ${booking.location}\n\nPlease confirm availability and let me know the next steps.`
  );
  const whatsappUrl = `https://wa.me/256752420911?text=${whatsappMessage}`;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative max-w-lg w-full rounded-3xl overflow-hidden border border-[#5C6CA8]/22 bg-[#F9FBFF] text-[#18203B] shadow-[0_32px_90px_rgba(36,52,102,0.28)] my-6 flex flex-col max-h-[92vh]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="h-1.5 w-full bg-gradient-to-r from-[#9CC8EC] via-[#C3B4EE] to-[#F7B89B]" />

          <button
            type="button"
            onClick={onClose}
            className="btn-effect-magnetic-outline absolute top-4 left-4 px-3 py-1.5 cursor-pointer z-20 flex items-center gap-1 text-xs font-medium"
            title="Back / Close dialog"
            aria-label="Back"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <button
            onClick={onClose}
            className="btn-effect-glass-3d absolute top-4 right-4 p-2 text-[#566085] hover:text-[#18203B] cursor-pointer z-20"
            title="Close dialog"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-6 sm:p-8 space-y-5 text-center overflow-y-auto">
            <div className="relative flex items-center justify-center pt-2">
              <motion.div
                animate={{ scale: [1, 1.35, 1], opacity: [0.35, 0, 0.35] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute w-28 h-28 rounded-full bg-[#C3B4EE]/45"
              />
              <motion.div
                initial={{ scale: 0, rotate: -35 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
                className="w-20 h-20 rounded-full bg-gradient-to-br from-[#273668] via-[#4E458E] to-[#37669C] border-4 border-white shadow-xl flex items-center justify-center relative z-10 text-white"
              >
                <motion.svg
                  className="w-10 h-10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <motion.path
                    d="M20 6L9 17l-5-5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.6, delay: 0.25, ease: 'easeOut' }}
                  />
                </motion.svg>
              </motion.div>
            </div>

            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[#4E458E] text-[11px] font-semibold uppercase tracking-[0.16em]">
                <Sparkles className="w-3.5 h-3.5 text-[#B55432]" />
                <span>Inquiry Submitted Successfully</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-['Syne'] text-[#18203B] tracking-[-0.03em]">
                You&apos;re All Set, {booking.clientName.split(' ')[0]}!
              </h2>
              <p className="text-xs sm:text-sm text-[#566085] max-w-sm mx-auto leading-relaxed">
                Your event inquiry has been logged in our dispatch schedule. Our coordinators are reviewing your date.
              </p>
            </div>

            <Summary3DPreview
              mode={booking.eventType}
              scaleFactor={0.85 + (booking.guestCount || 300) / 4000}
              heightClass="h-32"
              label="Reserved Setup 3D Summary"
              sublabel={booking.referenceNumber}
            />

            <div className="p-4 rounded-2xl bg-[#EBF3FC]/75 border border-[#9CC8EC] flex items-center justify-between gap-3 text-left">
              <div>
                <span className="text-[10px] font-semibold text-[#566085] uppercase tracking-[0.14em] block">
                  Official Booking Reference
                </span>
                <span className="text-base sm:text-lg font-mono font-bold text-[#4E458E]">
                  {booking.referenceNumber}
                </span>
              </div>
              <button
                onClick={handleCopyRef}
                className="btn-effect-glass-3d px-3.5 py-2 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                title="Copy reference code"
              >
                {copied ? (
                  <>
                    <CheckCheck className="w-4 h-4 text-[#2B5C8F]" />
                    <span className="text-[#2B5C8F]">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#566085]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#5C6CA8]/18 text-xs text-left space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5 text-[#566085]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#2B5C8F] shrink-0" />
                  <span className="truncate font-medium text-[#18203B]">
                    {booking.eventDate} ({booking.durationDays || 1} day)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#4E458E] shrink-0" />
                  <span className="truncate capitalize font-medium text-[#18203B]">
                    {booking.eventType.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#B55432] shrink-0" />
                  <span className="truncate">{booking.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-[#2B5C8F] shrink-0" />
                  <span className="truncate">{booking.guestCount || 300} Guests</span>
                </div>
              </div>

              {booking.selectedServices && booking.selectedServices.length > 0 && (
                <div className="pt-2.5 border-t border-[#5C6CA8]/12 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-[#566085] font-medium">Services:</span>
                  {booking.selectedServices.slice(0, 3).map((srv, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-[#EFEAF9] border border-[#C3B4EE] text-[10px] text-[#4E458E] font-medium"
                    >
                      {srv.replace(/-/g, ' ')}
                    </span>
                  ))}
                  {booking.selectedServices.length > 3 && (
                    <span className="text-[10px] text-[#566085]">+{booking.selectedServices.length - 3} more</span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#4E458E] font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#B55432]" />
              <span>Fast Track: Coordinator responds within 30 minutes</span>
            </div>

            <div className="space-y-3 pt-1">
              <button
                onClick={() => {
                  triggerMockEmailConfirmation({
                    referenceNumber: booking.referenceNumber,
                    clientName: booking.clientName,
                    phone: booking.phone,
                    eventType: booking.eventType,
                    eventDate: booking.eventDate,
                    location: booking.location,
                    durationDays: booking.durationDays,
                    guestCount: booking.guestCount,
                    selectedServices: booking.selectedServices,
                  });
                }}
                className="btn-effect-shimmer w-full py-3 px-4 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mail className="w-4 h-4 text-[#4E458E]" />
                <span>View / Resend Confirmation Email</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#566085]" />
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="tactile-pill-btn w-full py-3.5 px-5 text-xs sm:text-sm inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Instant WhatsApp Confirmation</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </a>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${COMPANY_CONTACT_INFO.phone}`}
                  className="btn-effect-peach py-2.5 px-3 font-medium text-xs flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Operations</span>
                </a>

                <button
                  onClick={() => {
                    onClose();
                    if (onNavigateHome) onNavigateHome();
                  }}
                  className="btn-effect-magnetic-outline py-2.5 px-3 font-medium text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Back / Done</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
