import React, { useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react';
import { Booking, Service, BookingStatus, ServiceCategory } from '../types';
import { BookingConflictDetails } from '../utils/bookingConflictValidator';
import { HoldToDeleteButton } from './HoldToDeleteButton';
import { copyTextSafely } from '../utils/browserSafe';
import {
  Trash2,
  Phone,
  MessageCircle,
  Mail,
  Eye,
  Calendar,
  MapPin,
  Users,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  AlertTriangle,
  MoveLeft,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';

interface SwipeableBookingCardProps {
  booking: Booking;
  services: Service[];
  isSelected: boolean;
  conflict?: BookingConflictDetails;
  onInspectConflict?: (booking: Booking, conflict: BookingConflictDetails) => void;
  onToggleSelect: (e: React.MouseEvent) => void;
  onDeleteRequest: (booking: Booking) => void;
  onViewDetails: (booking: Booking) => void;
  onViewEmail: (booking: Booking) => void;
  onUpdateStatus: (id: string, status: BookingStatus) => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  formatUGX: (amount: number) => string;
}

export const SwipeableBookingCard: React.FC<SwipeableBookingCardProps> = ({
  booking,
  services,
  isSelected,
  conflict,
  onInspectConflict,
  onToggleSelect,
  onDeleteRequest,
  onViewDetails,
  onViewEmail,
  onUpdateStatus,
  isExpanded,
  onToggleExpand,
  formatUGX,
}) => {
  const [copiedRef, setCopiedRef] = useState(false);
  const [isSwipingPastThreshold, setIsSwipingPastThreshold] = useState(false);
  const [, setSwipeOffset] = useState(0);

  const x = useMotionValue(0);
  const trashScale = useTransform(x, [0, -80, -140], [0.8, 1.1, 1.3]);
  const trashRotate = useTransform(x, [0, -80, -140], [0, -12, -25]);
  const deleteBgOpacity = useTransform(x, [0, -30, -100], [0.4, 0.85, 1]);

  const handleCopyRef = (e: React.MouseEvent) => {
    e.stopPropagation();
    void copyTextSafely(booking.referenceNumber);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 1800);
  };

  const handleDragUpdate = () => {
    const currentX = x.get();
    setSwipeOffset(currentX);
    if (currentX <= -80) {
      if (!isSwipingPastThreshold) setIsSwipingPastThreshold(true);
    } else {
      if (isSwipingPastThreshold) setIsSwipingPastThreshold(false);
    }
  };

  const handleDragEnd = (_: any, info: { offset: { x: number }; velocity: { x: number } }) => {
    if (info.offset.x <= -85 || info.velocity.x <= -350) {
      onDeleteRequest(booking);
    }
    setIsSwipingPastThreshold(false);
    setSwipeOffset(0);
  };

  const orderedServicesList = booking.selectedServices.map(
    (sId) =>
      services.find((srv) => srv.id === sId) || {
        id: sId,
        title: sId,
        basePrice: 0,
        category: 'equipment' as ServiceCategory,
        shortDesc: 'Event Logistics Item',
        tagline: '',
        fullDesc: '',
        image: '',
        galleryImages: [],
        priceUnit: 'per event',
        features: [],
        specs: [],
        b2bAvailable: false,
      }
  );

  const statusColors = {
    confirmed: {
      pill: 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]',
      dot: 'bg-[#2B5C8F]',
      border: 'border-l-[#4E458E]',
    },
    pending: {
      pill: 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B]',
      dot: 'bg-[#C45E37]',
      border: 'border-l-[#F7B89B]',
    },
    completed: {
      pill: 'bg-[#E5F6EE] text-[#176443] border-[#8CD3B0]',
      dot: 'bg-[#176443]',
      border: 'border-l-[#34A874]',
    },
    cancelled: {
      pill: 'bg-[#FDF0EB] text-[#B83B28] border-[#E89B82]',
      dot: 'bg-[#B83B28]',
      border: 'border-l-[#E87C64]',
    },
  }[booking.status] || {
    pill: 'bg-[#EFEAF9] text-[#566085] border-[#5C6CA8]/25',
    dot: 'bg-[#566085]',
    border: 'border-l-[#9CC8EC]',
  };

  return (
    <div className="relative rounded-2xl overflow-hidden shadow-[0_14px_32px_-16px_rgba(46,62,118,0.2)] select-none group">
      {/* 1. BACKGROUND DELETE ACTION TRAY */}
      <motion.div
        style={{ opacity: deleteBgOpacity }}
        className={`absolute inset-0 bg-gradient-to-l from-[#FAD5C7] via-[#FCE7DE] to-[#F9FBFF] flex items-center justify-end px-5 text-[#18203B] transition-colors duration-150 ${
          isSwipingPastThreshold ? 'ring-2 ring-[#E87C64]/60' : ''
        }`}
        onClick={() => onDeleteRequest(booking)}
      >
        <div className="flex items-center gap-2.5 cursor-pointer">
          <div className="flex flex-col items-end text-right">
            <span className="text-xs font-bold tracking-wider uppercase text-[#B83B28] flex items-center gap-1">
              {isSwipingPastThreshold ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[#B55432] animate-spin" />
                  <span>Release to Verify Delete!</span>
                </>
              ) : (
                <>
                  <MoveLeft className="w-3.5 h-3.5 text-[#B83B28] animate-pulse" />
                  <span>Swipe to Delete</span>
                </>
              )}
            </span>
            <span className="text-[10px] text-[#566085] font-medium">
              Ref #{booking.referenceNumber}
            </span>
          </div>

          <motion.div
            style={{ scale: trashScale, rotate: trashRotate }}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-md transition-all ${
              isSwipingPastThreshold
                ? 'bg-[#DC483A] text-white ring-4 ring-[#F7B89B]/50'
                : 'bg-[#FDF0EB] text-[#B83B28] border border-[#E89B82]/60'
            }`}
          >
            <Trash2 className="w-5 h-5" />
          </motion.div>
        </div>
      </motion.div>

      {/* 2. FOREGROUND CARD */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -130, right: 0 }}
        dragElastic={0.12}
        onDrag={handleDragUpdate}
        onDragEnd={handleDragEnd}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
        className={`relative z-10 bg-white/95 rounded-2xl p-4 sm:p-5 transition-colors border-l-4 ${statusColors.border} ${
          conflict?.hasConflict
            ? 'border border-[#E79E7F] shadow-md'
            : 'border border-[#5C6CA8]/18'
        } ${
          isSelected ? 'bg-[#EFEAF9]/70 ring-2 ring-[#4E458E]/50' : 'hover:border-[#9E8CE0]/55'
        }`}
      >
        {/* Top Header Strip */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#5C6CA8]/15">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSelect}
              className="p-1 rounded-md text-[#566085] hover:text-[#18203B] transition-colors cursor-pointer"
              title={isSelected ? 'Deselect Booking' : 'Select Booking'}
            >
              {isSelected ? (
                <CheckSquare className="w-4 h-4 text-[#4E458E]" />
              ) : (
                <Square className="w-4 h-4 text-[#566085]" />
              )}
            </button>

            <div className="flex items-center gap-1.5 bg-[#EBF3FC] px-2.5 py-1 rounded-full border border-[#5C6CA8]/20">
              <span className="font-mono font-bold text-xs text-[#18203B]">
                {booking.referenceNumber}
              </span>
              <button
                type="button"
                onClick={handleCopyRef}
                className="text-[#566085] hover:text-[#4E458E] transition-colors p-0.5 cursor-pointer"
                title="Copy reference code"
              >
                {copiedRef ? (
                  <Check className="w-3 h-3 text-[#2B5C8F]" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {conflict?.hasConflict && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspectConflict?.(booking, conflict);
                }}
                className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-transform hover:scale-105 border ${
                  conflict.severity === 'critical'
                    ? 'bg-[#FDF0EB] text-[#B83B28] border-[#E89B82] animate-pulse'
                    : 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B]'
                }`}
                title={conflict.summary}
              >
                <AlertTriangle className="w-2.5 h-2.5" />
                <span>{conflict.badgeText}</span>
              </button>
            )}

            <span
              className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border inline-flex items-center ${statusColors.pill}`}
            >
              <span>{booking.status}</span>
            </span>

            <div
              className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EFEAF9] border border-[#5C6CA8]/18 text-[#566085] text-[10px] font-medium"
              title="Swipe left to delete this booking"
            >
              <MoveLeft className="w-3 h-3 text-[#4E458E] animate-pulse" />
              <span className="hidden sm:inline">Swipe</span>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="pt-3 space-y-2.5">
          {conflict?.hasConflict && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                onInspectConflict?.(booking, conflict);
              }}
              className="p-2.5 rounded-xl border border-[#F7B89B] bg-[#FCE4D8]/65 hover:bg-[#FCE4D8] text-[#18203B] flex items-center justify-between gap-2 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 bg-white text-[#B55432] border border-[#F7B89B]">
                  <ShieldAlert className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-[11px] uppercase tracking-wide flex items-center gap-1.5 text-[#B55432]">
                    <span>
                      {conflict.severity === 'critical'
                        ? 'Calendar Overlap Detected'
                        : 'Logistics Buffer Clash'}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white text-[#18203B] font-normal border border-[#F7B89B]/60">
                      {conflict.overlappingDates.join(', ')}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#566085] truncate mt-0.5">
                    {conflict.summary}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn-effect-peach px-2.5 py-1 text-[10px] font-bold uppercase shrink-0 cursor-pointer"
              >
                Inspect
              </button>
            </div>
          )}

          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-[#18203B] tracking-tight leading-tight">
                {booking.clientName}
              </h4>
              {booking.companyName && (
                <p className="text-xs text-[#566085] font-medium">{booking.companyName}</p>
              )}
            </div>

            <div className="text-right shrink-0">
              <div className="text-sm font-bold text-[#4E458E] font-mono">
                {formatUGX(booking.estimatedTotal || 0)}
              </div>
              <span className="text-[10px] text-[#566085]">Total Est.</span>
            </div>
          </div>

          {/* Key Event Badges Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#566085]">
            <div className="flex items-center gap-1.5 bg-[#EBF3FC]/70 px-2.5 py-1.5 rounded-xl border border-[#5C6CA8]/15">
              <Calendar className="w-3.5 h-3.5 text-[#2B5C8F] shrink-0" />
              <span className="font-semibold text-[#18203B]">{booking.eventDate}</span>
              <span className="text-[10px] text-[#566085]">
                ({booking.durationDays || 1} day{(booking.durationDays || 1) > 1 ? 's' : ''})
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-[#EBF3FC]/70 px-2.5 py-1.5 rounded-xl border border-[#5C6CA8]/15 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#B55432] shrink-0" />
              <span className="truncate text-[#18203B]" title={booking.location}>
                {booking.location || 'Uganda Event Venue'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-[#EFEAF9]/70 px-2.5 py-1.5 rounded-xl border border-[#5C6CA8]/15">
              <span className="capitalize font-semibold text-[#18203B]">
                {booking.eventType.replace('_', ' ')}
              </span>
              <span className="text-[#566085]">&bull;</span>
              <span className="flex items-center gap-1 text-[11px] text-[#566085]">
                <Users className="w-3 h-3 text-[#4E458E]" />
                {booking.guestCount || 200} Guests
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-[#EFEAF9]/70 px-2.5 py-1.5 rounded-xl border border-[#5C6CA8]/15 justify-between">
              <span className="font-mono text-xs font-semibold text-[#18203B] truncate">
                {booking.phone}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <a
                  href={`tel:${booking.phone}`}
                  onClick={(e) => e.stopPropagation()}
                  className="p-1 rounded-md bg-white hover:bg-[#EBF3FC] text-[#2B5C8F] border border-[#5C6CA8]/20 transition-colors"
                  title="Call Client"
                >
                  <Phone className="w-3 h-3" />
                </a>
                <a
                  href={`https://wa.me/${booking.phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(booking.clientName)}%2C%20regarding%20your%20SBL%20Events%20booking%20Ref%20${booking.referenceNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-1 rounded-md bg-[#FCE4D8] hover:bg-[#F7B89B] text-[#18203B] border border-[#F7B89B] transition-colors"
                  title="WhatsApp Client"
                >
                  <MessageCircle className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Selected Services Badges */}
          <div className="flex flex-wrap gap-1 pt-1">
            {orderedServicesList.slice(0, 3).map((srv) => (
              <span
                key={srv.id}
                className="text-[10px] px-2 py-0.5 rounded-md bg-[#EBF3FC]/80 border border-[#5C6CA8]/18 text-[#566085] truncate max-w-[140px]"
                title={srv.title}
              >
                {srv.title}
              </span>
            ))}
            {orderedServicesList.length > 3 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#EFEAF9] text-[#4E458E] font-semibold border border-[#C3B4EE]">
                +{orderedServicesList.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* EXPANDED SPECIFICATIONS DRAWER */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 pt-3 border-t border-[#5C6CA8]/15 space-y-3 overflow-hidden text-xs"
            >
              <div>
                <span className="text-[10px] text-[#566085] font-semibold uppercase tracking-wider block mb-1">
                  Full Equipment Specifications
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {orderedServicesList.map((srv) => (
                    <div
                      key={srv.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-[#EBF3FC]/70 border border-[#5C6CA8]/15 text-[11px]"
                    >
                      <span className="font-semibold text-[#18203B]">{srv.title}</span>
                      <span className="text-[#4E458E] font-mono font-bold">
                        {formatUGX(srv.basePrice)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {booking.customRequests && (
                <div className="p-2.5 rounded-xl bg-[#EFEAF9]/70 border border-[#5C6CA8]/15 text-[11px] text-[#566085]">
                  <strong className="block text-[#18203B] mb-0.5">Client Special Requests:</strong>
                  {booking.customRequests}
                </div>
              )}

              {/* Quick Status Buttons */}
              <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                {booking.status !== 'confirmed' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(booking.id, 'confirmed')}
                    className="btn-effect-bloom px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm &amp; Place in Calendar</span>
                  </button>
                )}
                {booking.status !== 'completed' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(booking.id, 'completed')}
                    className="btn-effect-shimmer px-3 py-1.5 text-xs cursor-pointer"
                  >
                    Mark Completed
                  </button>
                )}
                {booking.status !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(booking.id, 'cancelled')}
                    className="btn-effect-magnetic-outline px-3 py-1.5 text-xs text-[#B83B28] cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Card Footer Actions Strip */}
        <div className="mt-3 pt-2.5 border-t border-[#5C6CA8]/15 flex items-center justify-between gap-2 flex-wrap">
          <button
            type="button"
            onClick={onToggleExpand}
            className="flex items-center gap-1 text-xs text-[#566085] hover:text-[#18203B] font-semibold cursor-pointer py-1"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-[#4E458E]" />
                <span>Hide Specs</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-[#4E458E]" />
                <span>View Full Specs</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onViewEmail(booking)}
              className="btn-effect-glass-3d p-2 text-[#4E458E] cursor-pointer"
              title="View / Send Client Email Receipt"
            >
              <Mail className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onViewDetails(booking)}
              className="btn-effect-magnetic-outline p-2 text-[#18203B] cursor-pointer"
              title="Full Booking Modal"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>

            <HoldToDeleteButton
              compact
              holdDurationMs={950}
              idleLabel="Delete"
              holdingLabel="Hold"
              onConfirmDelete={() => onDeleteRequest(booking)}
              title="Press and hold to delete booking (or swipe card left)"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};
