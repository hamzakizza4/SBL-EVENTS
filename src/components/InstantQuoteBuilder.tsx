import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { COMPANY_CONTACT_INFO } from '../data/mockData';
import { EventType } from '../types';
import {
  calculateInteractiveQuote,
  DispatchZone,
  QUOTE_STANDARD_PRESETS,
  QuotePowerMode,
} from '../utils/quoteCalculator';
import { formatUGX } from '../utils/currencyUtils';
import { HoldToActionButton } from './HoldToActionButton';
import {
  Calculator,
  Check,
  Calendar,
  MapPin,
  Users,
  Clock,
  Zap,
  MessageCircle,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { motion } from 'motion/react';

interface InstantQuoteBuilderProps {
  compact?: boolean;
  onApplyQuote?: () => void;
}

export const InstantQuoteBuilder: React.FC<InstantQuoteBuilderProps> = ({
  compact = false,
  onApplyQuote,
}) => {
  const { services, openBookingModal, showToast } = useApp();

  const selectableItems = useMemo(() => {
    if (services && services.length > 0) {
      return services.map((s) => ({
        id: s.id,
        label: s.title,
        subtitle: s.tagline || s.category,
        basePrice: s.basePrice || 1800000,
      }));
    }
    return QUOTE_STANDARD_PRESETS.map((p) => ({
      id: p.id,
      label: p.label,
      subtitle: p.unitSummary,
      basePrice: p.baseRateUGX,
    }));
  }, [services]);

  const [eventType, setEventType] = useState<EventType>('wedding');
  const [guestCount, setGuestCount] = useState<number>(400);
  const [durationDays, setDurationDays] = useState<number>(1);
  const [dispatchZone, setDispatchZone] = useState<DispatchZone>('masaka_lwengo');
  const [powerMode, setPowerMode] = useState<QuotePowerMode>('generator_needed');
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    selectableItems.slice(0, 2).map((i) => i.id)
  );

  // Keep selectedIds synced if catalog loads dynamically from Firestore
  React.useEffect(() => {
    if (selectedIds.length === 0 && selectableItems.length > 0) {
      setSelectedIds(selectableItems.slice(0, 2).map((i) => i.id));
    }
  }, [selectableItems]);

  const quote = useMemo(
    () =>
      calculateInteractiveQuote({
        eventType,
        guestCount,
        durationDays,
        dispatchZone,
        powerMode,
        selectedServiceIds: selectedIds,
        servicesCatalog: services,
      }),
    [eventType, guestCount, durationDays, dispatchZone, powerMode, selectedIds, services]
  );

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetBuilder = () => {
    setEventType('wedding');
    setGuestCount(400);
    setDurationDays(1);
    setDispatchZone('masaka_lwengo');
    setPowerMode('generator_needed');
    setSelectedIds(selectableItems.slice(0, 2).map((i) => i.id));
  };

  const handleApplyToBooking = () => {
    const matchedCatalogIds = selectedIds.filter((id) =>
      services.some((s) => s.id === id)
    );

    openBookingModal({
      eventType,
      guestCount,
      durationDays,
      selectedServices: matchedCatalogIds,
      estimatedTotal: quote.estimatedTotalUGX,
      addons: quote.addons,
      location:
        dispatchZone === 'masaka_lwengo'
          ? 'Masaka / Lwengo'
          : dispatchZone === 'kampala_entebbe'
          ? 'Kampala / Entebbe'
          : 'Regional Uganda',
      customRequests: `Interactive Quote Estimate (${formatUGX(
        quote.estimatedTotalUGX
      )}):\n${quote.summaryText}`,
    });

    showToast(
      'Quote Applied to Reservation',
      `Estimated package (${formatUGX(quote.estimatedTotalUGX)}) prefilled into your booking form.`,
      'success'
    );
    onApplyQuote?.();
  };

  const whatsappQuoteHref = useMemo(() => {
    const text = `Hello SBL Events! Here is my interactive quote estimate:\n\n${quote.summaryText}\n\nPlease confirm equipment availability.`;
    const digits = COMPANY_CONTACT_INFO.whatsapp || '256752420911';
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }, [quote.summaryText]);

  return (
    <section
      id="instant-quote-builder"
      aria-label="Instant Interactive Quote Builder"
      className={`w-full rounded-3xl border border-[#5C6CA8]/20 bg-white/95 text-[#18203B] shadow-[0_24px_54px_-26px_rgba(56,72,128,0.22)] overflow-hidden ${
        compact ? 'p-5 sm:p-6' : 'p-5 sm:p-8'
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#5C6CA8]/14">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4E458E]">
            <Calculator className="w-4 h-4 shrink-0" />
            <span>Instant UGX Estimate</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#566085] font-medium">Real-time Package Sizing</span>
          </div>
          <h2 className="font-syne text-xl sm:text-2xl font-bold text-[#18203B] tracking-[-0.02em]">
            Interactive Production Quote Builder
          </h2>
        </div>

        <button
          type="button"
          onClick={resetBuilder}
          className="self-start sm:self-auto min-h-[44px] px-4 py-2 rounded-full border border-[#5C6CA8]/20 bg-[#F4F8FE] hover:bg-[#EBF3FC] text-xs font-semibold text-[#566085] hover:text-[#18203B] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* 2-Column Interactive Configurator + Live Estimate Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-6 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-7 space-y-6 min-w-0">
          {/* Event Type Segmented Selector */}
          <div className="space-y-2.5">
            <label className="text-xs font-semibold text-[#18203B] flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#4E458E]" />
              <span>1. Event Category</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'wedding', label: 'Wedding / Kwanjula' },
                { id: 'corporate', label: 'Corporate Gala' },
                { id: 'concert_festival', label: 'Concert / Stage' },
                { id: 'private_party', label: 'Private Celebration' },
                { id: 'tent_lending_b2b', label: 'B2B Partner (-12%)' },
              ].map((type) => {
                const active = eventType === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setEventType(type.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'bg-[#273668] text-white border-[#273668] shadow-xs'
                        : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B] hover:border-[#4E458E]/40'
                    }`}
                  >
                    {type.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Equipment / Service Selection */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label className="font-semibold text-[#18203B]">
                2. Select Tents, Stage, LED, Sound &amp; Lighting
              </label>
              <span className="font-mono tabular-nums text-[#4E458E] font-semibold whitespace-nowrap">
                {selectedIds.length} Selected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {selectableItems.map((item) => {
                const isSelected = selectedIds.includes(item.id);
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => toggleItem(item.id)}
                    className={`min-h-[54px] p-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EFEAF9]/75 border-[#4E458E] text-[#18203B]'
                        : 'bg-white border-[#5C6CA8]/18 text-[#18203B] hover:border-[#4E458E]/45'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate">{item.label}</p>
                      <p className="text-[11px] text-[#566085] truncate tabular-nums">
                        From {formatUGX(item.basePrice)} · {item.subtitle}
                      </p>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                        isSelected
                          ? 'bg-[#4E458E] text-white border-transparent'
                          : 'bg-[#F4F8FE] border-[#5C6CA8]/25'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Guest Scale & Duration Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/16 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#18203B] inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#4E458E]" />
                  <span>Guest Capacity</span>
                </span>
                <span className="font-mono tabular-nums font-bold text-[#4E458E]">
                  {guestCount.toLocaleString()} Pax
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={3000}
                step={50}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                aria-label="Guest Capacity"
                className="w-full h-2 accent-[#4E458E] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#566085] font-mono tabular-nums">
                <span>50</span>
                <span>500</span>
                <span>1,500</span>
                <span>3,000+</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/16 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#18203B] inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#2B5C8F]" />
                  <span>Event Duration</span>
                </span>
                <span className="font-mono tabular-nums font-bold text-[#2B5C8F]">
                  {durationDays} {durationDays === 1 ? 'Day' : 'Days'}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[1, 2, 3, 5].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDurationDays(days)}
                    className={`min-h-[40px] rounded-xl text-xs font-bold font-mono tabular-nums border cursor-pointer transition-colors ${
                      durationDays === days
                        ? 'bg-[#2B5C8F] text-white border-[#2B5C8F]'
                        : 'bg-white text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dispatch Corridor & Power Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#18203B] inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#B55432]" />
                <span>Venue Dispatch Zone</span>
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { id: 'masaka_lwengo', label: 'Masaka / Lwengo (Depot Free)' },
                  { id: 'kampala_entebbe', label: 'Kampala / Entebbe (+850K)' },
                  { id: 'regional_uganda', label: 'Upcountry Uganda (+1.65M)' },
                ].map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setDispatchZone(zone.id as DispatchZone)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border text-left transition-colors cursor-pointer ${
                      dispatchZone === zone.id
                        ? 'bg-[#EFEAF9] text-[#4E458E] border-[#4E458E]'
                        : 'bg-white text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                    }`}
                  >
                    {zone.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#18203B] inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#4E458E]" />
                <span>Silent Power Backup</span>
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { id: 'generator_needed', label: 'Include Cummins Generator' },
                  { id: 'venue_power_available', label: 'Use Venue 3-Phase Power' },
                  { id: 'unsure', label: 'Site Inspection Will Advise' },
                ].map((pwr) => (
                  <button
                    key={pwr.id}
                    type="button"
                    onClick={() => setPowerMode(pwr.id as QuotePowerMode)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border text-left transition-colors cursor-pointer ${
                      powerMode === pwr.id
                        ? 'bg-[#EBF3FC] text-[#2B5C8F] border-[#2B5C8F]'
                        : 'bg-white text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                    }`}
                  >
                    {pwr.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sticky Itemized Estimate Summary */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl border border-[#5C6CA8]/22 bg-[#F9FBFF] p-5 sm:p-6 space-y-5">
          <div className="space-y-1 pb-4 border-b border-[#5C6CA8]/14">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E458E]">
              Live Estimate Breakdown
            </span>
            <div className="flex items-baseline justify-between gap-2 pt-1">
              <span className="font-syne text-2xl sm:text-3xl font-extrabold text-[#18203B] font-mono tabular-nums">
                {formatUGX(quote.estimatedTotalUGX)}
              </span>
            </div>
            <p className="text-xs text-[#566085] font-mono tabular-nums">
              Range: {formatUGX(quote.lowEstimateUGX)} – {formatUGX(quote.highEstimateUGX)}
            </p>
          </div>

          {/* Itemized Lines */}
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 text-xs">
            {quote.lineItems.length > 0 ? (
              quote.lineItems.map((line) => (
                <div
                  key={line.id}
                  className="flex items-start justify-between gap-3 pb-2 border-b border-[#5C6CA8]/10"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#18203B] truncate">{line.label}</p>
                    <p className="text-[11px] text-[#566085] truncate">{line.detail}</p>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-[#18203B] shrink-0">
                    {formatUGX(line.amountUGX)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#566085] py-2">
                Select at least one service item on the left to calculate an estimate.
              </p>
            )}

            {quote.multiDayAdjustmentUGX > 0 && (
              <div className="flex items-center justify-between text-[#566085]">
                <span>Additional Days ({durationDays - 1}d hold)</span>
                <span className="font-mono tabular-nums font-semibold text-[#18203B]">
                  +{formatUGX(quote.multiDayAdjustmentUGX)}
                </span>
              </div>
            )}

            {quote.powerUGX > 0 && (
              <div className="flex items-center justify-between text-[#566085]">
                <span>Silent Cummins Generator</span>
                <span className="font-mono tabular-nums font-semibold text-[#18203B]">
                  +{formatUGX(quote.powerUGX)}
                </span>
              </div>
            )}

            {quote.logisticsUGX > 0 && (
              <div className="flex items-center justify-between text-[#566085]">
                <span>Transport Mobilization</span>
                <span className="font-mono tabular-nums font-semibold text-[#18203B]">
                  +{formatUGX(quote.logisticsUGX)}
                </span>
              </div>
            )}

            {quote.b2bSavingsUGX > 0 && (
              <div className="flex items-center justify-between text-[#1E6B52] font-semibold">
                <span>B2B Partner Rate (-12%)</span>
                <span className="font-mono tabular-nums">-{formatUGX(quote.b2bSavingsUGX)}</span>
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-2xl bg-[#EFEAF9]/75 border border-[#C3B4EE]/55 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#4E458E]">Recommended 30% Booking Deposit</span>
            <span className="font-mono tabular-nums font-extrabold text-[#18203B]">
              {formatUGX(quote.deposit30UGX)}
            </span>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleApplyToBooking}
              disabled={selectedIds.length === 0}
              className={`w-full min-h-[48px] py-3 px-5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2 transition-all ${
                selectedIds.length === 0
                  ? 'bg-[#EBF3FC] text-[#566085] cursor-not-allowed border border-[#5C6CA8]/20'
                  : 'tactile-pill-btn cursor-pointer'
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Apply Quote to Reservation</span>
            </button>

            <HoldToActionButton
              variant="whatsapp"
              size="md"
              fullWidth
              label="Hold to Send Quote on WhatsApp"
              holdingLabel="Opening WhatsApp..."
              href={whatsappQuoteHref}
              external
              icon={<MessageCircle className="w-4 h-4 shrink-0" />}
            />
          </div>

          <p className="text-[11px] text-[#566085] text-center leading-relaxed">
            Final pricing is confirmed after site ground inspection. Includes professional crew rigging and strike.
          </p>
        </div>
      </div>
    </section>
  );
};
