import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Booking } from '../types';
import { COMPANY_CONTACT_INFO } from '../data/mockData';
import { lookupBookingsInFirestore } from '../services/firestoreSync';
import { formatUGX } from '../utils/currencyUtils';
import { HoldToActionButton } from './HoldToActionButton';
import {
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  MapPin,
  Users,
  Copy,
  Check,
  Receipt,
  MessageCircle,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const BookingLookupPanel: React.FC = () => {
  const { bookings, services, openEmailModal, showToast } = useApp();

  const [queryText, setQueryText] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearchingCloud, setIsSearchingCloud] = useState(false);
  const [cloudMatches, setCloudMatches] = useState<Booking[]>([]);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  const localMatches = useMemo(() => {
    const clean = queryText.trim();
    if (!clean || !hasSearched) return [];

    const upper = clean.toUpperCase();
    const digits = clean.replace(/[^0-9]/g, '');

    return bookings.filter((b) => {
      const refMatch = (b.referenceNumber || '').toUpperCase() === upper;
      const bDigits = (b.phone || '').replace(/[^0-9]/g, '');
      const phoneMatch =
        digits.length >= 6 &&
        bDigits.length >= 6 &&
        bDigits.slice(-9) === digits.slice(-9);
      return refMatch || phoneMatch;
    });
  }, [bookings, queryText, hasSearched]);

  const matchedBookings = useMemo(() => {
    const map = new Map<string, Booking>();
    [...localMatches, ...cloudMatches].forEach((b) => {
      map.set(b.id, b);
    });
    return Array.from(map.values()).sort((a, b) =>
      (b.eventDate || '').localeCompare(a.eventDate || '')
    );
  }, [localMatches, cloudMatches]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = queryText.trim();
    if (trimmed.length < 4) {
      showToast(
        'Enter Reference or Phone',
        'Please enter your booking reference (e.g. SBL-2026-1234) or phone number.',
        'warning'
      );
      return;
    }

    setHasSearched(true);
    setIsSearchingCloud(true);
    try {
      const fetched = await lookupBookingsInFirestore(trimmed);
      setCloudMatches(fetched);
    } finally {
      setIsSearchingCloud(false);
    }
  };

  const handleCopyRef = (refCode: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(refCode).catch(() => {});
    }
    setCopiedRef(refCode);
    showToast('Reference Copied', `Copied ${refCode} to clipboard.`, 'info');
    setTimeout(() => setCopiedRef(null), 2000);
  };

  const resolveServiceTitle = (sId: string) => {
    const found = services.find((s) => s.id === sId);
    return found ? found.title : sId.replace(/-/g, ' ');
  };

  const getCountdownLabel = (dateStr: string) => {
    if (!dateStr) return 'Schedule TBD';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${dateStr}T00:00:00`);
    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > 0) return `In ${diffDays} day${diffDays === 1 ? '' : 's'}`;
    if (diffDays === 0) return 'Event Day Today';
    return `${Math.abs(diffDays)} day${Math.abs(diffDays) === 1 ? '' : 's'} ago`;
  };

  return (
    <section
      id="booking-lookup-panel"
      aria-label="Live Booking Status and Reference Lookup"
      className="max-w-3xl mx-auto space-y-6"
    >
      <div className="rounded-3xl border border-[#5C6CA8]/20 bg-white/95 p-5 sm:p-8 shadow-[0_24px_54px_-26px_rgba(56,72,128,0.22)] space-y-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4E458E]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Self-Service Tracker</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#566085] font-medium">Real-Time Firestore Sync</span>
          </div>
          <h2 className="font-syne text-xl sm:text-2xl font-bold text-[#18203B] tracking-[-0.02em]">
            Check Live Booking Status
          </h2>
          <p className="text-xs sm:text-sm text-[#566085] leading-relaxed">
            Enter your reservation code (for example SBL-2026-4821) or the phone number you booked with to check confirmation status, payment balance, and rigging schedule.
          </p>
        </div>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#566085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="booking-lookup-input"
              type="text"
              value={queryText}
              onChange={(e) => {
                setQueryText(e.target.value);
                if (!e.target.value.trim()) {
                  setHasSearched(false);
                  setCloudMatches([]);
                }
              }}
              placeholder="Reference Code (SBL-2026-...) or Phone Number"
              aria-label="Booking Reference or Phone Number"
              className="w-full min-h-[48px] pl-10 pr-4 rounded-2xl bg-[#EBF3FC]/75 border border-[#5C6CA8]/22 text-sm text-[#18203B] placeholder-[#566085]/75 focus:outline-none focus:border-[#4E458E]"
            />
          </div>
          <button
            type="submit"
            disabled={isSearchingCloud}
            className="tactile-pill-btn min-h-[48px] px-6 py-3 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>{isSearchingCloud ? 'Checking...' : 'Track Booking'}</span>
          </button>
        </form>
      </div>

      {/* Results State */}
      <AnimatePresence mode="wait">
        {hasSearched && isSearchingCloud && matchedBookings.length === 0 && (
          <motion.div
            key="searching"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl border border-[#5C6CA8]/18 bg-white/90 p-6 space-y-3"
          >
            <div className="h-5 w-44 rounded-lg bg-[#EBF3FC] animate-pulse" />
            <div className="h-4 w-72 rounded-lg bg-[#EBF3FC] animate-pulse" />
            <div className="h-20 w-full rounded-2xl bg-[#F4F8FE] animate-pulse" />
          </motion.div>
        )}

        {hasSearched && !isSearchingCloud && matchedBookings.length === 0 && (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl border border-[#5C6CA8]/20 bg-white/95 p-7 text-center space-y-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#FCE4D8] text-[#B55432] mx-auto flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="font-syne text-base font-bold text-[#18203B]">
                No Matching Reservation Found
              </h3>
              <p className="text-xs text-[#566085] leading-relaxed">
                Double-check your reference code spelling or try the exact WhatsApp phone number used during submission. Our coordinators can also locate your file directly.
              </p>
            </div>
            <div className="flex items-center justify-center">
              <HoldToActionButton
                variant="whatsapp"
                size="sm"
                label="Hold to Ask Dispatch Desk"
                holdingLabel="Opening WhatsApp..."
                href={`https://wa.me/${COMPANY_CONTACT_INFO.whatsapp || '256752420911'}?text=${encodeURIComponent(
                  `Hello SBL Events! Please help check the status of my booking lookup (${queryText}).`
                )}`}
                external
              />
            </div>
          </motion.div>
        )}

        {matchedBookings.length > 0 && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {matchedBookings.map((booking) => {
              const total = booking.estimatedTotal || 0;
              const paid = booking.amountPaid || 0;
              const balance =
                booking.balanceDue !== undefined ? booking.balanceDue : Math.max(0, total - paid);

              const stepIndex =
                booking.status === 'completed'
                  ? 3
                  : booking.status === 'confirmed'
                  ? 2
                  : booking.status === 'pending'
                  ? 1
                  : 0;

              const whatsappFollowUp = `https://wa.me/${
                COMPANY_CONTACT_INFO.whatsapp || '256752420911'
              }?text=${encodeURIComponent(
                `Hello SBL Events! Following up on booking ${booking.referenceNumber} (${booking.clientName}) scheduled for ${booking.eventDate}.`
              )}`;

              return (
                <article
                  key={booking.id}
                  className="rounded-3xl border border-[#5C6CA8]/22 bg-white/95 p-5 sm:p-7 shadow-[0_20px_48px_-24px_rgba(56,72,128,0.22)] space-y-5"
                >
                  {/* Top Summary */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#5C6CA8]/14">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <button
                          type="button"
                          onClick={() => handleCopyRef(booking.referenceNumber)}
                          className="font-mono tabular-nums font-bold text-[#4E458E] hover:text-[#18203B] inline-flex items-center gap-1.5 cursor-pointer"
                          title="Copy Reference Code"
                        >
                          <span>{booking.referenceNumber}</span>
                          {copiedRef === booking.referenceNumber ? (
                            <Check className="w-3.5 h-3.5 text-[#1E6B52]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 opacity-70" />
                          )}
                        </button>
                        <span aria-hidden="true" className="text-[#566085]">·</span>
                        <span className="capitalize font-semibold text-[#566085]">
                          {String(booking.eventType).replace(/_/g, ' ')}
                        </span>
                        <span aria-hidden="true" className="text-[#566085]">·</span>
                        <span className="font-semibold text-[#2B5C8F] tabular-nums">
                          {getCountdownLabel(booking.eventDate)}
                        </span>
                      </div>
                      <h3 className="font-syne text-lg sm:text-xl font-bold text-[#18203B] truncate">
                        {booking.clientName}
                      </h3>
                    </div>

                    {/* Explicit Status Indicator (Icon + Label) */}
                    <div
                      className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider border ${
                        booking.status === 'confirmed' || booking.status === 'completed'
                          ? 'bg-[#E3F5EE] border-[#96D7BE] text-[#1E6B52]'
                          : booking.status === 'cancelled'
                          ? 'bg-[#FDF0EB] border-[#E89B82] text-[#B83B28]'
                          : 'bg-[#EFEAF9] border-[#C3B4EE] text-[#4E458E]'
                      }`}
                    >
                      {booking.status === 'confirmed' || booking.status === 'completed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : booking.status === 'cancelled' ? (
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{booking.status}</span>
                    </div>
                  </div>

                  {/* Visual Progress Stepper */}
                  {booking.status !== 'cancelled' && (
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {[
                        { num: 1, title: 'Request Logged', sub: 'In dispatch queue' },
                        { num: 2, title: 'Date Confirmed', sub: 'Rigging slot locked' },
                        { num: 3, title: 'Event Completed', sub: 'Production closed' },
                      ].map((step) => {
                        const reached = stepIndex >= step.num;
                        return (
                          <div
                            key={step.num}
                            className={`p-3 rounded-2xl border transition-colors ${
                              reached
                                ? 'bg-[#EBF3FC] border-[#2B5C8F]/40 text-[#18203B]'
                                : 'bg-[#F9FBFF] border-[#5C6CA8]/14 text-[#566085] opacity-70'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 font-bold">
                              <span
                                className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-mono tabular-nums shrink-0 ${
                                  reached
                                    ? 'bg-[#273668] text-white'
                                    : 'bg-[#EBF3FC] text-[#566085]'
                                }`}
                              >
                                {step.num}
                              </span>
                              <span className="truncate">{step.title}</span>
                            </div>
                            <p className="text-[11px] mt-1 truncate pl-6">{step.sub}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Event Metadata & Financials */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/14 space-y-1">
                      <span className="text-[#566085] inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#4E458E]" />
                        <span>Event Date</span>
                      </span>
                      <p className="font-mono tabular-nums font-bold text-[#18203B] text-sm">
                        {booking.eventDate} ({booking.durationDays || 1}d)
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/14 space-y-1">
                      <span className="text-[#566085] inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#B55432]" />
                        <span>Venue &amp; Scale</span>
                      </span>
                      <p className="font-bold text-[#18203B] truncate">
                        {booking.location}
                      </p>
                      <p className="text-[11px] text-[#566085] inline-flex items-center gap-1 tabular-nums">
                        <Users className="w-3 h-3" />
                        <span>{booking.guestCount} Guests</span>
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/14 space-y-1">
                      <span className="text-[#566085]">Quote &amp; Balance</span>
                      <p className="font-mono tabular-nums font-bold text-[#18203B] text-sm">
                        {total > 0 ? formatUGX(total) : 'Custom Quote'}
                      </p>
                      {total > 0 && (
                        <p className="text-[11px] font-mono tabular-nums text-[#B55432] font-semibold">
                          Balance: {formatUGX(balance)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Selected Equipment */}
                  {booking.selectedServices && booking.selectedServices.length > 0 && (
                    <div className="text-xs text-[#566085] pt-1">
                      <span className="font-semibold text-[#18203B]">Reserved Packages: </span>
                      <span>
                        {booking.selectedServices.map(resolveServiceTitle).join(' · ')}
                      </span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-[#5C6CA8]/14">
                    <button
                      type="button"
                      onClick={() =>
                        openEmailModal({
                          referenceNumber: booking.referenceNumber,
                          clientName: booking.clientName,
                          email: booking.email,
                          phone: booking.phone,
                          eventType: booking.eventType,
                          eventDate: booking.eventDate,
                          location: booking.location,
                          durationDays: booking.durationDays,
                          guestCount: booking.guestCount,
                          selectedServices: booking.selectedServices,
                          customRequests: booking.customRequests,
                          createdAt: booking.createdAt,
                        })
                      }
                      className="btn-effect-magnetic-outline min-h-[44px] px-4 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Receipt className="w-4 h-4 text-[#4E458E]" />
                      <span>View Receipt</span>
                    </button>

                    <HoldToActionButton
                      variant="whatsapp"
                      size="sm"
                      label="Hold to Message Coordinator"
                      holdingLabel="Opening WhatsApp..."
                      href={whatsappFollowUp}
                      external
                      icon={<MessageCircle className="w-4 h-4 shrink-0" />}
                    />
                  </div>
                </article>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
