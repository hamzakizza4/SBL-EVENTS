import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookingConflictDetails } from '../utils/bookingConflictValidator';
import { Booking } from '../types';
import {
  AlertTriangle,
  Calendar,
  X,
  User,
  Phone,
  MessageCircle,
  Clock,
  ShieldAlert,
  MapPin,
  Sparkles,
} from 'lucide-react';

interface BookingConflictAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  conflict: BookingConflictDetails | null;
  onNavigateToCalendar?: () => void;
}

export const BookingConflictAlertModal: React.FC<BookingConflictAlertModalProps> = ({
  isOpen,
  onClose,
  booking,
  conflict,
  onNavigateToCalendar,
}) => {
  if (!isOpen || !booking || !conflict || !conflict.hasConflict) return null;

  const isCritical = conflict.severity === 'critical';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#18203B]/45 backdrop-blur-xl"
        />

        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#F9FBFF] border border-[#5C6CA8]/22 shadow-[0_32px_90px_rgba(36,52,102,0.28)] p-6 sm:p-8 text-[#18203B] space-y-6"
        >
          <button
            type="button"
            onClick={onClose}
            className="btn-effect-magnetic-outline absolute top-5 right-5 p-2 text-[#566085] hover:text-[#18203B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isCritical
                  ? 'bg-[#FDF0EB] text-[#B83B28] border border-[#E89B82] shadow-xs animate-pulse'
                  : 'bg-[#FCE4D8] text-[#B55432] border border-[#F7B89B]'
              }`}
            >
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                    isCritical
                      ? 'bg-[#FDF0EB] text-[#B83B28] border-[#E89B82]'
                      : 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B]'
                  }`}
                >
                  {conflict.badgeText}
                </span>
                <span className="text-xs text-[#566085] font-mono">
                  Target Ref #{booking.referenceNumber}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em] mt-1">
                {isCritical ? 'Schedule Conflict Detected' : 'Logistics Buffer Warning'}
              </h3>
              <p className="text-xs sm:text-sm text-[#566085] mt-1">
                {conflict.summary}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FCE4D8]/60 border border-[#F7B89B] space-y-2 text-[#18203B]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#18203B] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#B55432]" />
                <span>Overlapping Event Dates ({conflict.overlapCount} Day{conflict.overlapCount > 1 ? 's' : ''}):</span>
              </span>
              <span className="font-mono text-[11px] text-[#566085]">
                Double-booking prevention active
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {conflict.overlappingDates.map((date) => (
                <span
                  key={date}
                  className="px-3 py-1 rounded-xl bg-white border border-[#F7B89B] text-[#B55432] font-mono font-bold text-xs flex items-center gap-1"
                >
                  <Clock className="w-3 h-3 text-[#B55432]" />
                  <span>{date}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#EBF3FC]/75 border border-[#9CC8EC] space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#5C6CA8]/15">
                <span className="text-xs font-semibold text-[#2B5C8F] uppercase tracking-wider">
                  Incoming Request
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white text-[#18203B] border border-[#5C6CA8]/20">
                  {booking.status.toUpperCase()}
                </span>
              </div>
              <div className="space-y-1.5 text-xs">
                <p className="font-bold text-[#18203B] text-sm">{booking.clientName}</p>
                <div className="flex items-center gap-1.5 text-[#566085]">
                  <Calendar className="w-3.5 h-3.5 text-[#2B5C8F]" />
                  <span>{booking.eventDate} ({booking.durationDays || 1} day{booking.durationDays && booking.durationDays > 1 ? 's' : ''})</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#566085]">
                  <MapPin className="w-3.5 h-3.5 text-[#B55432]" />
                  <span className="line-clamp-1">{booking.location}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#566085]">
                  <User className="w-3.5 h-3.5 text-[#4E458E]" />
                  <span>{booking.phone}</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#EFEAF9]/80 border border-[#C3B4EE] space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#5C6CA8]/15">
                <span className="text-xs font-semibold text-[#4E458E] uppercase tracking-wider">
                  Existing Reservation
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#4E458E] text-white">
                  {conflict.conflictingStatus?.toUpperCase() || 'RESERVED'}
                </span>
              </div>
              <div className="space-y-1.5 text-xs">
                <p className="font-bold text-[#18203B] text-sm">
                  {conflict.conflictingClient || conflict.conflictingTitle}
                </p>
                <div className="flex items-center gap-1.5 text-[#566085]">
                  <Calendar className="w-3.5 h-3.5 text-[#4E458E]" />
                  <span>{conflict.conflictingDates}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#566085]">
                  <Clock className="w-3.5 h-3.5 text-[#2B5C8F]" />
                  <span>Ref: #{conflict.conflictingRef}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#566085] italic">
                  <span>Source: {conflict.conflictingSource === 'calendar' ? 'Calendar Event' : 'Confirmed Booking'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#5C6CA8]/18 space-y-2">
            <h4 className="text-xs font-bold text-[#4E458E] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#B55432]" />
              <span>Recommended Administrator Action</span>
            </h4>
            <p className="text-xs text-[#566085] leading-relaxed">
              {conflict.recommendation}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3 border-t border-[#5C6CA8]/15">
            {booking.phone && (
              <a
                href={`https://wa.me/${booking.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                  `Hello ${booking.clientName}, this is SBL Event Logistics regarding your booking request #${booking.referenceNumber} for ${booking.eventType} on ${booking.eventDate}. We noticed a calendar scheduling conflict with an existing reservation. We would love to discuss offering an alternate date or dedicated equipment options.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto px-5 py-2.5 tactile-pill-btn text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Client (Propose Alternate Date)</span>
              </a>
            )}

            {booking.phone && (
              <a
                href={`tel:${booking.phone}`}
                className="btn-effect-peach w-full sm:w-auto px-4 py-2.5 text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Phone className="w-4 h-4" />
                <span>Call Client</span>
              </a>
            )}

            {onNavigateToCalendar && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToCalendar();
                }}
                className="btn-effect-shimmer w-full sm:w-auto px-4 py-2.5 text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#4E458E]" />
                <span>Open Calendar Schedule</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="btn-effect-magnetic-outline w-full sm:w-auto px-4 py-2.5 font-semibold text-xs cursor-pointer"
            >
              Dismiss Notice
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
