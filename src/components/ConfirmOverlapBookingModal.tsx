import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookingConflictDetails } from '../utils/bookingConflictValidator';
import { Booking } from '../types';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

interface ConfirmOverlapBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  conflict: BookingConflictDetails | null;
  onProceedAnyway: (booking: Booking) => void;
}

export const ConfirmOverlapBookingModal: React.FC<ConfirmOverlapBookingModalProps> = ({
  isOpen,
  onClose,
  booking,
  conflict,
  onProceedAnyway,
}) => {
  if (!isOpen || !booking || !conflict) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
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
          className="relative w-full max-w-lg rounded-[28px] bg-[#F9FBFF] border border-[#F7B89B] shadow-[0_32px_90px_rgba(36,52,102,0.28)] p-6 sm:p-7 text-[#18203B] space-y-5"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#FCE4D8] border border-[#F7B89B] text-[#B55432] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>

          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em]">
              Double-Booking Confirmation Guard
            </h3>
            <p className="text-xs text-[#566085]">
              You are about to confirm a booking request that overlaps with an existing reservation in the calendar.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#EBF3FC]/75 border border-[#5C6CA8]/18 text-xs space-y-2 text-[#18203B]">
            <div className="flex items-center justify-between font-semibold text-[#4E458E]">
              <span>Target: #{booking.referenceNumber} ({booking.clientName})</span>
              <span className="font-mono text-[#18203B]">{booking.eventDate}</span>
            </div>
            <div className="text-[#566085] text-[11px] leading-relaxed">
              <span className="font-semibold text-[#18203B]">Clashing Reservation:</span>{' '}
              {conflict.summary}
            </div>
            <div className="flex flex-wrap gap-1 pt-1">
              {conflict.overlappingDates.map((d) => (
                <span
                  key={d}
                  className="px-2 py-0.5 rounded-md bg-white border border-[#F7B89B] text-[#B55432] text-[10px] font-mono font-bold"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>

          <div className="text-[11px] text-[#566085] bg-[#EFEAF9]/70 p-3.5 rounded-xl border border-[#C3B4EE]/60">
            Confirming this booking will schedule concurrent equipment logistics. Ensure you have sufficient tents, sound rigs, and trucks before approving.
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-effect-magnetic-outline w-full sm:w-auto px-4 py-2.5 font-semibold text-xs cursor-pointer"
            >
              Cancel &amp; Propose New Date
            </button>
            <button
              type="button"
              onClick={() => onProceedAnyway(booking)}
              className="btn-effect-peach w-full sm:w-auto px-5 py-2.5 text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Confirm Overlap Anyway</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
