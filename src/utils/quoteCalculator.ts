import { BookingAddon, EventType, Service } from '../types';

export type DispatchZone = 'masaka_lwengo' | 'kampala_entebbe' | 'regional_uganda';
export type QuotePowerMode = 'generator_needed' | 'venue_power_available' | 'unsure';

export interface QuotePresetItem {
  id: string;
  label: string;
  category: string;
  baseRateUGX: number;
  scalesWithGuests: boolean;
  unitSummary: string;
}

export const QUOTE_STANDARD_PRESETS: QuotePresetItem[] = [
  {
    id: 'preset-mega-tent',
    label: 'Clear-Span Mega Pavilion Tent',
    category: 'tents',
    baseRateUGX: 3500000,
    scalesWithGuests: true,
    unitSummary: 'Aluminium frame + draping',
  },
  {
    id: 'preset-stage-truss',
    label: 'Concert Stage & Heavy Box Truss',
    category: 'tents',
    baseRateUGX: 2800000,
    scalesWithGuests: false,
    unitSummary: 'Modular deck + overhead rig',
  },
  {
    id: 'preset-led-wall',
    label: 'P3.9 Daylight LED Video Wall',
    category: 'screens',
    baseRateUGX: 4200000,
    scalesWithGuests: false,
    unitSummary: 'Live camera processor included',
  },
  {
    id: 'preset-sound-array',
    label: 'Line-Array Sound & Digital Console',
    category: 'sound-mc',
    baseRateUGX: 2400000,
    scalesWithGuests: true,
    unitSummary: 'Subwoofers + wireless mics',
  },
  {
    id: 'preset-lighting-rig',
    label: 'Intelligent Beam & Wash Lighting',
    category: 'lighting',
    baseRateUGX: 1650000,
    scalesWithGuests: false,
    unitSummary: 'DMX console + haze atmosphere',
  },
  {
    id: 'preset-vip-restrooms',
    label: 'VIP Luxury Mobile Restroom Trailer',
    category: 'restrooms',
    baseRateUGX: 1400000,
    scalesWithGuests: true,
    unitSummary: 'Attendant + porcelain suites',
  },
  {
    id: 'preset-decor-lounge',
    label: 'Bridal & VIP Lounge Styling',
    category: 'production',
    baseRateUGX: 2200000,
    scalesWithGuests: true,
    unitSummary: 'Florals + backdrop + seating',
  },
];

export interface QuoteInput {
  eventType: EventType;
  guestCount: number;
  durationDays: number;
  dispatchZone: DispatchZone;
  powerMode: QuotePowerMode;
  selectedServiceIds: string[];
  servicesCatalog: Service[];
  includeB2BDiscount?: boolean;
}

export interface QuoteLineItem {
  id: string;
  label: string;
  detail: string;
  amountUGX: number;
}

export interface QuoteEstimateResult {
  lineItems: QuoteLineItem[];
  equipmentSubtotalUGX: number;
  multiDayAdjustmentUGX: number;
  powerUGX: number;
  logisticsUGX: number;
  b2bSavingsUGX: number;
  estimatedTotalUGX: number;
  lowEstimateUGX: number;
  highEstimateUGX: number;
  deposit30UGX: number;
  addons: BookingAddon[];
  summaryText: string;
}

const DISPATCH_FEES: Record<DispatchZone, { label: string; feeUGX: number }> = {
  masaka_lwengo: { label: 'Masaka / Lwengo Depot Corridor', feeUGX: 0 },
  kampala_entebbe: { label: 'Kampala / Entebbe Mobilization', feeUGX: 850000 },
  regional_uganda: { label: 'Upcountry Regional Transport', feeUGX: 1650000 },
};

const SCALE_SENSITIVE_CATEGORIES = new Set(['tents', 'sound-mc', 'production', 'restrooms']);

export function getGuestScaleMultiplier(guestCount: number): number {
  if (guestCount <= 250) return 0.85;
  if (guestCount <= 500) return 1.0;
  if (guestCount <= 1000) return 1.32;
  if (guestCount <= 1800) return 1.65;
  return 2.05;
}

export function calculateInteractiveQuote(input: QuoteInput): QuoteEstimateResult {
  const guestCount = Math.max(50, input.guestCount || 400);
  const durationDays = Math.max(1, Math.min(14, input.durationDays || 1));
  const guestMultiplier = getGuestScaleMultiplier(guestCount);

  const lineItems: QuoteLineItem[] = [];
  const addons: BookingAddon[] = [];
  let equipmentSubtotalUGX = 0;

  input.selectedServiceIds.forEach((selectedId) => {
    const catalogItem = input.servicesCatalog.find((s) => s.id === selectedId);
    const presetItem = QUOTE_STANDARD_PRESETS.find((p) => p.id === selectedId);

    if (catalogItem) {
      const rawBase = catalogItem.basePrice && catalogItem.basePrice > 0 ? catalogItem.basePrice : 1800000;
      const scales = SCALE_SENSITIVE_CATEGORIES.has(catalogItem.category);
      const amount = Math.round((scales ? rawBase * guestMultiplier : rawBase) / 50000) * 50000;
      equipmentSubtotalUGX += amount;
      lineItems.push({
        id: catalogItem.id,
        label: catalogItem.title,
        detail: scales ? `Sized for ~${guestCount.toLocaleString()} guests` : 'Full standard production unit',
        amountUGX: amount,
      });
      addons.push({ id: catalogItem.id, name: catalogItem.title, price: amount, quantity: 1 });
    } else if (presetItem) {
      const amount = Math.round(
        (presetItem.scalesWithGuests ? presetItem.baseRateUGX * guestMultiplier : presetItem.baseRateUGX) / 50000
      ) * 50000;
      equipmentSubtotalUGX += amount;
      lineItems.push({
        id: presetItem.id,
        label: presetItem.label,
        detail: presetItem.scalesWithGuests
          ? `${presetItem.unitSummary} · ${guestCount.toLocaleString()} pax`
          : presetItem.unitSummary,
        amountUGX: amount,
      });
      addons.push({ id: presetItem.id, name: presetItem.label, price: amount, quantity: 1 });
    }
  });

  // Multi-day hold rate: extra days billed at 45% of daily base equipment fee
  const multiDayAdjustmentUGX =
    durationDays > 1 ? Math.round((equipmentSubtotalUGX * 0.45 * (durationDays - 1)) / 50000) * 50000 : 0;

  // Power supply calculation
  const powerUGX =
    input.powerMode === 'generator_needed'
      ? guestCount >= 1000
        ? 1450000 * durationDays
        : 950000 * durationDays
      : 0;

  // Regional dispatch mobilization
  const zoneMeta = DISPATCH_FEES[input.dispatchZone] || DISPATCH_FEES.masaka_lwengo;
  const logisticsUGX = zoneMeta.feeUGX;

  const grossBeforeDiscount = equipmentSubtotalUGX + multiDayAdjustmentUGX + powerUGX + logisticsUGX;
  const isB2B = input.includeB2BDiscount || input.eventType === 'tent_lending_b2b' || input.eventType === 'b2b-lending';
  const b2bSavingsUGX = isB2B ? Math.round((equipmentSubtotalUGX * 0.12) / 50000) * 50000 : 0;

  const estimatedTotalUGX = Math.max(0, grossBeforeDiscount - b2bSavingsUGX);
  const lowEstimateUGX = Math.round((estimatedTotalUGX * 0.92) / 50000) * 50000;
  const highEstimateUGX = Math.round((estimatedTotalUGX * 1.1) / 50000) * 50000;
  const deposit30UGX = Math.round((estimatedTotalUGX * 0.3) / 50000) * 50000;

  const summaryLines = [
    `Event Type: ${String(input.eventType).replace(/_/g, ' ')}`,
    `Guests: ${guestCount.toLocaleString()} pax · Duration: ${durationDays} day(s)`,
    `Dispatch Zone: ${zoneMeta.label}`,
    `Power: ${input.powerMode === 'generator_needed' ? 'Silent Cummins Generator Included' : input.powerMode === 'venue_power_available' ? 'Venue Power' : 'Advisory Needed'}`,
    `Items (${lineItems.length}): ${lineItems.map((i) => i.label).join(', ') || 'Custom Equipment Package'}`,
    `Estimated Quote: UGX ${estimatedTotalUGX.toLocaleString('en-US')} (30% Deposit: UGX ${deposit30UGX.toLocaleString('en-US')})`,
  ];

  return {
    lineItems,
    equipmentSubtotalUGX,
    multiDayAdjustmentUGX,
    powerUGX,
    logisticsUGX,
    b2bSavingsUGX,
    estimatedTotalUGX,
    lowEstimateUGX,
    highEstimateUGX,
    deposit30UGX,
    addons,
    summaryText: summaryLines.join('\n'),
  };
}
