import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Booking } from '../types';
import { Trash2, AlertTriangle, X, Calendar, MapPin } from 'lucide-react';
import { HoldToDeleteButton } from './HoldToDeleteButton';
import { Summary3DPreview } from './Summary3DPreview';

interface DeleteBookingModalProps {
  isOpen: boolean;
  booking: Booking | null;
  onClose: () => void;
  onConfirm: (booking: Booking) => void;
  formatUGX: (amount: number) => string;
}

export const DeleteBookingModal: React.FC<DeleteBookingModalProps> = ({
  isOpen,
  booking,
  onClose,
  onConfirm,
  formatUGX,
}) => {
  if (!isOpen || !booking) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-xl"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-[#F9FBFF] border border-[#5C6CA8]/20 rounded-[28px] p-6 sm:p-7 shadow-[0_32px_80px_rgba(36,52,102,0.28)] text-[#18203B] relative overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FDF0EB] border border-[#E89B82]/45 flex items-center justify-center text-[#B83B28] shadow-xs">
                <Trash2 className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B55432]">
                  Hold-to-Delete Verification
                </span>
                <h3 className="text-lg font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em] leading-tight">
                  Delete Booking?
                </h3>
              </div>
            </div>

            <button
              onClick={onClose}
              className="btn-effect-magnetic-outline p-2 text-[#566085] hover:text-[#18203B] cursor-pointer"
              aria-label="Close delete dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 3D Setup Model Summary */}
          <div className="mb-4">
            <Summary3DPreview
              mode={booking.eventType}
              scaleFactor={0.85 + (booking.guestCount || 300) / 4000}
              heightClass="h-32"
              label="Reservation Setup Model"
              sublabel={booking.referenceNumber}
            />
          </div>

          {/* Booking Summary Card */}
          <div className="p-4 rounded-2xl bg-[#EBF3FC]/70 border border-[#5C6CA8]/18 mb-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#4E458E] bg-white px-2.5 py-0.5 rounded-md border border-[#5C6CA8]/20">
                {booking.referenceNumber}
              </span>
              <span className="text-xs font-bold text-[#18203B] font-mono">
                {formatUGX(booking.estimatedTotal || 0)}
              </span>
            </div>

            <h4 className="text-base font-bold text-[#18203B]">
              {booking.clientName}
            </h4>

            <div className="flex flex-col gap-1 text-xs text-[#566085]">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#4E458E] shrink-0" />
                <span>{booking.eventDate} ({booking.durationDays || 1} day{(booking.durationDays || 1) > 1 ? 's' : ''})</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#B55432] shrink-0" />
                <span className="truncate">{booking.location || 'Uganda Venue'}</span>
              </div>
            </div>
          </div>

          {/* Warning Message */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FDF0EB] border border-[#E89B82]/45 text-[#8E3121] text-xs mb-5">
            <AlertTriangle className="w-4 h-4 text-[#B83B28] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Press and hold below to permanently remove this booking, release scheduled equipment in the calendar, and sync deletion to cloud storage.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-effect-magnetic-outline w-full py-3 px-4 font-semibold text-xs cursor-pointer text-center"
            >
              Keep Booking
            </button>
            <HoldToDeleteButton
              holdDurationMs={1100}
              idleLabel="Hold to Delete"
              holdingLabel="Deleting"
              onConfirmDelete={() => onConfirm(booking)}
              className="w-full py-3"
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
