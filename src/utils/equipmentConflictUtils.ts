import { Booking, CalendarEvent, InventoryItem, Service } from '../types';
import { addDaysToDateString, getDatesBetween } from './bookingDateUtils';
import { buildAllBookingConflictsMap, BookingConflictDetails } from './bookingConflictValidator';

export type FleetCategoryKey =
  | 'tents'
  | 'staging'
  | 'screens'
  | 'sound'
  | 'lighting'
  | 'restrooms'
  | 'power';

export interface EquipmentCategoryLoad {
  categoryKey: FleetCategoryKey;
  label: string;
  committedUnits: number;
  totalWarehouseUnits: number;
  remainingUnits: number;
  status: 'clear' | 'tight' | 'conflict';
  bookingsInvolved: {
    id: string;
    referenceNumber: string;
    clientName: string;
    status: string;
    eventDate: string;
    overlapType: 'same_day' | 'buffer_window';
  }[];
}

export interface DayFleetConflictSummary {
  dateStr: string;
  overallStatus: 'clear' | 'tight' | 'conflict';
  scheduleConflicts: {
    booking: Booking;
    conflict: BookingConflictDetails;
  }[];
  equipmentLoads: EquipmentCategoryLoad[];
  activeAndBufferBookings: {
    booking: Booking;
    overlapType: 'same_day' | 'buffer_window';
  }[];
  conflictCount: number;
  tightCount: number;
}

const FLEET_CATEGORY_META: Record<FleetCategoryKey, { label: string; defaultStock: number; keywords: string[] }> = {
  tents: {
    label: 'Mega Tents & Marquees',
    defaultStock: 4,
    keywords: ['tent', 'marquee', 'canopy', 'dome', 'pavilion', 'tents'],
  },
  staging: {
    label: 'Stages & Heavy Trusses',
    defaultStock: 3,
    keywords: ['stage', 'truss', 'rigging', 'platform', 'deck'],
  },
  screens: {
    label: 'Outdoor LED Video Walls',
    defaultStock: 3,
    keywords: ['led', 'screen', 'video wall', 'p3.9', 'p2.6', 'screens'],
  },
  sound: {
    label: 'Line-Array Sound & PA',
    defaultStock: 4,
    keywords: ['sound', 'audio', 'disco', 'speaker', 'line-array', 'mc', 'sound-mc'],
  },
  lighting: {
    label: 'Intelligent Stage Lighting',
    defaultStock: 4,
    keywords: ['light', 'lighting', 'beam', 'wash', 'par', 'dmx'],
  },
  restrooms: {
    label: 'VIP Mobile Restrooms',
    defaultStock: 3,
    keywords: ['toilet', 'restroom', 'sanitation', 'vip trailer', 'restrooms'],
  },
  power: {
    label: 'Silent Cummins Generators',
    defaultStock: 3,
    keywords: ['generator', 'kva', 'cummins', 'power'],
  },
};

function inferFleetCategories(
  booking: Booking,
  services: Service[]
): FleetCategoryKey[] {
  const matched = new Set<FleetCategoryKey>();
  const textTokens: string[] = [
    booking.eventType || '',
    booking.tentSizeNeeded || '',
    booking.lightingStyle || '',
    booking.customRequests || '',
  ];

  (booking.selectedServices || []).forEach((sId) => {
    const srv = services.find((item) => item.id === sId);
    if (srv) {
      textTokens.push(srv.category, srv.title, srv.tagline || '');
    } else {
      textTokens.push(sId);
    }
  });

  (booking.addons || []).forEach((addon) => {
    textTokens.push(addon.name, addon.id);
  });

  const combined = textTokens.join(' ').toLowerCase();

  (Object.keys(FLEET_CATEGORY_META) as FleetCategoryKey[]).forEach((key) => {
    const meta = FLEET_CATEGORY_META[key];
    if (meta.keywords.some((kw) => combined.includes(kw))) {
      matched.add(key);
    }
  });

  if (booking.powerRequirement === 'generator_needed') {
    matched.add('power');
  }

  // Ensure every non-empty event with unmapped custom needs reserves core marquee/sound dispatch awareness
  if (matched.size === 0 && (booking.selectedServices?.length || 0) > 0) {
    matched.add('tents');
    matched.add('sound');
  }

  return Array.from(matched);
}

function getStockByCategory(inventory: InventoryItem[]): Record<FleetCategoryKey, number> {
  const counts: Record<FleetCategoryKey, number> = {
    tents: 0,
    staging: 0,
    screens: 0,
    sound: 0,
    lighting: 0,
    restrooms: 0,
    power: 0,
  };

  inventory.forEach((item) => {
    const text = `${item.category} ${item.name} ${item.specs}`.toLowerCase();
    const qty = Math.max(0, item.totalQuantity || item.availableQuantity || 0);
    (Object.keys(FLEET_CATEGORY_META) as FleetCategoryKey[]).forEach((key) => {
      if (FLEET_CATEGORY_META[key].keywords.some((kw) => text.includes(kw))) {
        counts[key] += qty;
      }
    });
  });

  // Fallback to operational depot capacity defaults if inventory list is empty or sparse
  (Object.keys(counts) as FleetCategoryKey[]).forEach((key) => {
    if (counts[key] === 0) {
      counts[key] = FLEET_CATEGORY_META[key].defaultStock;
    }
  });

  return counts;
}

export function analyzeDayFleetConflicts(
  dateStr: string,
  bookings: Booking[],
  calendarEvents: CalendarEvent[],
  services: Service[],
  inventory: InventoryItem[],
  bufferDaysBefore: number = 2,
  bufferDaysAfter: number = 0
): DayFleetConflictSummary {
  const conflictsMap = buildAllBookingConflictsMap(
    bookings,
    calendarEvents,
    bufferDaysBefore,
    bufferDaysAfter
  );

  const activeAndBufferBookings: DayFleetConflictSummary['activeAndBufferBookings'] = [];
  const scheduleConflicts: DayFleetConflictSummary['scheduleConflicts'] = [];

  bookings.forEach((b) => {
    if (b.status === 'cancelled' || !b.eventDate) return;
    const start = b.eventDate;
    const duration = Math.max(1, b.durationDays || 1);
    const end = b.endDate || addDaysToDateString(start, duration - 1);
    const activeDates = getDatesBetween(start, end);

    const isSameDay = activeDates.includes(dateStr);
    let isInBuffer = false;

    if (!isSameDay) {
      for (let i = 1; i <= bufferDaysBefore; i++) {
        if (addDaysToDateString(start, -i) === dateStr) isInBuffer = true;
      }
      for (let i = 1; i <= bufferDaysAfter; i++) {
        if (addDaysToDateString(end, i) === dateStr) isInBuffer = true;
      }
    }

    if (isSameDay || isInBuffer) {
      activeAndBufferBookings.push({
        booking: b,
        overlapType: isSameDay ? 'same_day' : 'buffer_window',
      });

      const conflict = conflictsMap.get(b.id);
      if (conflict && conflict.hasConflict) {
        scheduleConflicts.push({ booking: b, conflict });
      }
    }
  });

  // Check manual calendar holds too for stock deductions
  const dayCalEvents = calendarEvents.filter(
    (e) => e.status === 'booked' && e.startDate <= dateStr && e.endDate >= dateStr
  );

  const stockMap = getStockByCategory(inventory);
  const equipmentLoads: EquipmentCategoryLoad[] = [];

  (Object.keys(FLEET_CATEGORY_META) as FleetCategoryKey[]).forEach((catKey) => {
    const meta = FLEET_CATEGORY_META[catKey];
    const involved: EquipmentCategoryLoad['bookingsInvolved'] = [];

    activeAndBufferBookings.forEach(({ booking, overlapType }) => {
      const cats = inferFleetCategories(booking, services);
      if (cats.includes(catKey)) {
        involved.push({
          id: booking.id,
          referenceNumber: booking.referenceNumber,
          clientName: booking.clientName,
          status: booking.status,
          eventDate: booking.eventDate,
          overlapType,
        });
      }
    });

    // Also count unlinked calendar holds mentioning this gear keyword
    dayCalEvents.forEach((evt) => {
      if (evt.relatedBookingId) return;
      const evtText = `${evt.title} ${(evt.servicesSummary || []).join(' ')}`.toLowerCase();
      if (meta.keywords.some((kw) => evtText.includes(kw))) {
        involved.push({
          id: evt.id,
          referenceNumber: 'CAL-HOLD',
          clientName: evt.clientName || evt.title,
          status: 'booked',
          eventDate: evt.startDate,
          overlapType: 'same_day',
        });
      }
    });

    const totalStock = stockMap[catKey];
    const committedUnits = involved.length;
    const remainingUnits = totalStock - committedUnits;

    let status: 'clear' | 'tight' | 'conflict' = 'clear';
    if (committedUnits > totalStock || involved.filter((i) => i.overlapType === 'same_day' && i.status === 'confirmed').length > 1 && totalStock <= 1) {
      status = 'conflict';
    } else if (committedUnits > 1 && remainingUnits <= 1) {
      status = 'tight';
    } else if (committedUnits >= 2 && totalStock <= 2) {
      status = 'conflict';
    }

    if (committedUnits > 0) {
      equipmentLoads.push({
        categoryKey: catKey,
        label: meta.label,
        committedUnits,
        totalWarehouseUnits: totalStock,
        remainingUnits,
        status,
        bookingsInvolved: involved,
      });
    }
  });

  const conflictCount =
    scheduleConflicts.filter((c) => c.conflict.severity === 'critical').length +
    equipmentLoads.filter((e) => e.status === 'conflict').length;
  const tightCount =
    scheduleConflicts.filter((c) => c.conflict.severity === 'warning').length +
    equipmentLoads.filter((e) => e.status === 'tight').length;

  const overallStatus: 'clear' | 'tight' | 'conflict' =
    conflictCount > 0 ? 'conflict' : tightCount > 0 ? 'tight' : 'clear';

  return {
    dateStr,
    overallStatus,
    scheduleConflicts,
    equipmentLoads,
    activeAndBufferBookings,
    conflictCount,
    tightCount,
  };
}
