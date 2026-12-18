import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Booking, CalendarEvent } from '../types';
import { getBlockedDatesMap, getTodayDateString } from '../utils/bookingDateUtils';
import { formatUGX } from '../utils/currencyUtils';
import { analyzeDayFleetConflicts, DayFleetConflictSummary } from '../utils/equipmentConflictUtils';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Users,
  CheckCircle2,
  Plus,
  ShieldCheck,
  Clock,
  MessageCircle,
  Eye,
  Trash2,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Sliders,
  X,
  Shield,
  Boxes,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HoldToDeleteButton } from './HoldToDeleteButton';
import { Summary3DPreview } from './Summary3DPreview';

interface AdminMonthlyCalendarProps {
  onOpenBookingDetails?: (booking: Booking) => void;
  onOpenManualBooking?: () => void;
  onOpenAddEventSlot?: () => void;
}

export const AdminMonthlyCalendar: React.FC<AdminMonthlyCalendarProps> = ({
  onOpenBookingDetails,
  onOpenManualBooking,
  onOpenAddEventSlot,
}) => {
  const {
    calendarEvents,
    bookings,
    services,
    inventory,
    bufferDaysBefore,
    bufferDaysAfter,
    setBufferDaysBefore,
    setBufferDaysAfter,
    updateBookingStatus,
    deleteBooking,
    deleteCalendarEvent,
    showToast,
  } = useApp();

  const todayStr = useMemo(() => getTodayDateString(), []);
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(() => getTodayDateString());
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'pending' | 'available' | 'conflicts'>('all');
  const [drawerTab, setDrawerTab] = useState<'schedule' | 'fleet'>('schedule');
  const [isBufferSettingsOpen, setIsBufferSettingsOpen] = useState<boolean>(false);

  const [deleteDateModalTarget, setDeleteDateModalTarget] = useState<{
    dateStr: string;
    confirmedBookings: Booking[];
    bookedCalEvents: CalendarEvent[];
  } | null>(null);

  const [deleteSingleModalTarget, setDeleteSingleModalTarget] = useState<Booking | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const blockedDatesMap = useMemo(() => {
    return getBlockedDatesMap(bookings, calendarEvents, bufferDaysBefore, bufferDaysAfter);
  }, [bookings, calendarEvents, bufferDaysBefore, bufferDaysAfter]);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const goToToday = () => {
    const now = new Date();
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDateStr(getTodayDateString());
  };

  const formatDayString = (day: number) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const getDayData = (dateStr: string) => {
    const dayBookings = bookings.filter((b) => {
      const matchStatus = b.status !== 'cancelled';
      const isStart = b.eventDate === dateStr;
      const isRange = b.eventDate <= dateStr && (b.endDate ? b.endDate >= dateStr : false);
      return matchStatus && (isStart || isRange);
    });

    const dayCalEvents = calendarEvents.filter((e) => {
      return e.startDate <= dateStr && e.endDate >= dateStr;
    });

    const bufferInfo = blockedDatesMap.get(dateStr);

    const confirmedCount =
      dayBookings.filter((b) => b.status === 'confirmed').length +
      dayCalEvents.filter((e) => e.status === 'booked').length;
    const pendingCount = dayBookings.filter((b) => b.status === 'pending').length;
    const hasBuffer = Boolean(bufferInfo?.isBufferDay) && confirmedCount === 0;
    const isAvailable = !bufferInfo && dayBookings.length === 0 && dayCalEvents.length === 0;

    return {
      dateStr,
      dayBookings,
      dayCalEvents,
      bufferInfo,
      confirmedCount,
      pendingCount,
      hasBuffer,
      isAvailable,
      isBlocked: Boolean(bufferInfo),
    };
  };

  const monthFleetConflictsMap = useMemo(() => {
    const map = new Map<string, DayFleetConflictSummary>();
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDayString(day);
      map.set(
        dateStr,
        analyzeDayFleetConflicts(
          dateStr,
          bookings,
          calendarEvents,
          services,
          inventory,
          bufferDaysBefore,
          bufferDaysAfter
        )
      );
    }
    return map;
  }, [year, month, daysInMonth, bookings, calendarEvents, services, inventory, bufferDaysBefore, bufferDaysAfter]);

  const monthStats = useMemo(() => {
    let confirmedEventsInMonth = 0;
    let pendingInquiriesInMonth = 0;
    let bufferDaysInMonth = 0;
    let openAvailableDaysInMonth = 0;
    let conflictDaysInMonth = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDayString(day);
      const data = getDayData(dateStr);
      const fleet = monthFleetConflictsMap.get(dateStr);
      if (data.confirmedCount > 0) confirmedEventsInMonth += data.confirmedCount;
      if (data.pendingCount > 0) pendingInquiriesInMonth += data.pendingCount;
      if (data.hasBuffer) bufferDaysInMonth += 1;
      if (data.isAvailable) openAvailableDaysInMonth += 1;
      if (fleet && fleet.overallStatus !== 'clear') conflictDaysInMonth += 1;
    }

    return {
      confirmedEventsInMonth,
      pendingInquiriesInMonth,
      bufferDaysInMonth,
      openAvailableDaysInMonth,
      conflictDaysInMonth,
    };
  }, [year, month, daysInMonth, bookings, calendarEvents, blockedDatesMap, monthFleetConflictsMap]);

  const selectedDayInfo = useMemo(() => {
    if (!selectedDateStr) return null;
    return getDayData(selectedDateStr);
  }, [selectedDateStr, bookings, calendarEvents, blockedDatesMap]);

  const selectedDayFleetSummary = useMemo(() => {
    if (!selectedDateStr) return null;
    return (
      monthFleetConflictsMap.get(selectedDateStr) ||
      analyzeDayFleetConflicts(
        selectedDateStr,
        bookings,
        calendarEvents,
        services,
        inventory,
        bufferDaysBefore,
        bufferDaysAfter
      )
    );
  }, [selectedDateStr, monthFleetConflictsMap, bookings, calendarEvents, services, inventory, bufferDaysBefore, bufferDaysAfter]);

  const getEventTypeColor = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('wedding') || t.includes('kwanjula')) {
      return { bg: 'bg-[#EFEAF9]', text: 'text-[#4E458E]', border: 'border-[#C3B4EE]/60', dot: 'bg-[#4E458E]' };
    }
    if (t.includes('concert') || t.includes('festival')) {
      return { bg: 'bg-[#FCE4D8]', text: 'text-[#B55432]', border: 'border-[#F7B89B]/70', dot: 'bg-[#B55432]' };
    }
    if (t.includes('corporate') || t.includes('expo')) {
      return { bg: 'bg-[#EBF3FC]', text: 'text-[#2B5C8F]', border: 'border-[#9CC8EC]/70', dot: 'bg-[#2B5C8F]' };
    }
    return { bg: 'bg-[#F4F8FE]', text: 'text-[#18203B]', border: 'border-[#5C6CA8]/20', dot: 'bg-[#566085]' };
  };

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyPrefixDays = Array.from({ length: firstDayIndex }, (_, i) => i);

  return (
    <div className="space-y-6">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-[0_18px_40px_-24px_rgba(56,72,128,0.24)]">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4E458E]">
            <CalendarIcon className="w-4 h-4 text-[#4E458E]" />
            <span>Operational Dispatch &amp; Fleet Availability</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#18203B] font-['Syne'] tracking-[-0.02em]">
            Production Schedule &amp; Date Availability Calendar
          </h2>
          <p className="text-xs text-[#566085] max-w-2xl">
            Track confirmed client events, pending inquiries, buffer lockdown days, and open weekend dates across Uganda.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setIsBufferSettingsOpen(!isBufferSettingsOpen)}
            className={`px-3.5 py-2 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              isBufferSettingsOpen ? 'btn-effect-peach' : 'btn-effect-glass-3d'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="tabular-nums">Buffer Config ({bufferDaysBefore}d / {bufferDaysAfter}d)</span>
          </button>

          {onOpenAddEventSlot && (
            <button
              type="button"
              onClick={onOpenAddEventSlot}
              className="btn-effect-magnetic-outline px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#4E458E]" />
              <span>Add Date Hold</span>
            </button>
          )}

          {onOpenManualBooking && (
            <button
              type="button"
              onClick={onOpenManualBooking}
              className="tactile-pill-btn px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Booking</span>
            </button>
          )}
        </div>
      </div>

      {/* Buffer Settings Accordion */}
      <AnimatePresence>
        {isBufferSettingsOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-6 rounded-3xl border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#4E458E]" />
                  <h3 className="text-sm font-extrabold text-[#18203B] font-['Syne']">
                    Automated Rigging &amp; Strike Buffer Protection
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsBufferSettingsOpen(false)}
                  className="text-[#566085] hover:text-[#18203B] text-xs cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#F4F8FE] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#18203B] block">Pre-Event Rigging Buffer</span>
                      <span className="text-[11px] text-[#566085]">Days locked before confirmed events for stage setup</span>
                    </div>
                    <span className="text-base font-extrabold font-mono tabular-nums text-[#2B5C8F] px-2.5 py-1 rounded-lg bg-white border border-[#5C6CA8]/20">
                      {bufferDaysBefore} Days
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {[0, 1, 2, 3, 4].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setBufferDaysBefore(days)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer tabular-nums ${
                          bufferDaysBefore === days
                            ? 'bg-[#273668] text-white shadow-sm'
                            : 'bg-white text-[#566085] hover:text-[#18203B] border border-[#5C6CA8]/18'
                        }`}
                      >
                        {days}d {days === 2 ? '★' : ''}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#EFEAF9]/60 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#18203B] block">Post-Event Teardown Buffer</span>
                      <span className="text-[11px] text-[#566085]">Days locked after event for strike &amp; fleet cleaning</span>
                    </div>
                    <span className="text-base font-extrabold font-mono tabular-nums text-[#4E458E] px-2.5 py-1 rounded-lg bg-white border border-[#5C6CA8]/20">
                      {bufferDaysAfter} Days
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {[0, 1, 2, 3].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setBufferDaysAfter(days)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer tabular-nums ${
                          bufferDaysAfter === days
                            ? 'bg-[#4E458E] text-white shadow-sm'
                            : 'bg-white text-[#566085] hover:text-[#18203B] border border-[#5C6CA8]/18'
                        }`}
                      >
                        {days}d {days === 1 ? '★' : ''}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Monthly Stats Strip (2-at-a-time Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#2B5C8F]">Confirmed Events</span>
            <CheckCircle2 className="w-4 h-4 text-[#2B5C8F]" />
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#18203B] font-mono tabular-nums block font-['Syne']">
            {monthStats.confirmedEventsInMonth}
          </span>
          <span className="text-[11px] text-[#566085]">Locked on dispatch roster</span>
        </div>

        <div className="p-4 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#B55432]">Pending Inquiries</span>
            <Clock className="w-4 h-4 text-[#B55432]" />
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#B55432] font-mono tabular-nums block font-['Syne']">
            {monthStats.pendingInquiriesInMonth}
          </span>
          <span className="text-[11px] text-[#566085]">Awaiting contract signoff</span>
        </div>

        <div className="p-4 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#4E458E]">Buffer Protected</span>
            <ShieldCheck className="w-4 h-4 text-[#4E458E]" />
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#18203B] font-mono tabular-nums block font-['Syne']">
            {monthStats.bufferDaysInMonth} Days
          </span>
          <span className="text-[11px] text-[#566085]">Rigging &amp; strike reserved</span>
        </div>

        <div className="p-4 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#566085]">Open Available</span>
            <Sparkles className="w-4 h-4 text-[#4E458E]" />
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#18203B] font-mono tabular-nums block font-['Syne']">
            {monthStats.openAvailableDaysInMonth} Days
          </span>
          <span className="text-[11px] text-[#566085]">Ready for incoming bookings</span>
        </div>
      </div>

      {/* 3. Main Monthly Calendar Grid & Side Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Calendar Matrix */}
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-5 shadow-[0_18px_40px_-24px_rgba(56,72,128,0.2)]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#5C6CA8]/14">
            <div className="flex items-center gap-3">
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                {monthNames[month]} {year}
              </h3>
              <button
                type="button"
                onClick={goToToday}
                className="btn-effect-magnetic-outline text-xs px-3 py-1 font-semibold text-[#4E458E] cursor-pointer whitespace-nowrap"
              >
                Today ({todayStr})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevMonth}
                className="p-2 rounded-xl bg-white hover:bg-[#EBF3FC] text-[#18203B] border border-[#5C6CA8]/20 transition-colors cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="p-2 rounded-xl bg-white hover:bg-[#EBF3FC] text-[#18203B] border border-[#5C6CA8]/20 transition-colors cursor-pointer"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[#566085] text-[11px] font-semibold">Filter:</span>
              {[
                { id: 'all', label: 'All Days' },
                { id: 'confirmed', label: 'Confirmed Events' },
                { id: 'pending', label: 'Pending' },
                { id: 'conflicts', label: `Conflicts (${monthStats.conflictDaysInMonth})` },
                { id: 'available', label: 'Available Only' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id as typeof statusFilter)}
                  className={`min-h-[36px] px-3 py-1 rounded-full font-semibold transition-all text-xs cursor-pointer whitespace-nowrap ${
                    statusFilter === f.id
                      ? f.id === 'conflicts'
                        ? 'bg-[#B55432] text-white'
                        : 'bg-[#273668] text-white'
                      : 'bg-white text-[#566085] hover:text-[#18203B] border border-[#5C6CA8]/18'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-[11px] text-[#566085] flex-wrap">
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4E458E]" />
                <span>Confirmed</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F5A989]" />
                <span>Pending</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
                <span>Conflict</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#9CC8EC]" />
                <span>Buffer</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-white border border-[#5C6CA8]/35" />
                <span>Open</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center text-xs font-bold text-[#566085] py-1 border-b border-[#5C6CA8]/14">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* 7-Column Calendar Matrix */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {emptyPrefixDays.map((i) => (
              <div key={`prefix-${i}`} className="min-h-[80px] sm:min-h-[104px] rounded-2xl bg-[#F4F8FE]/50 border border-[#5C6CA8]/10 opacity-50" />
            ))}

            {daysArray.map((day) => {
              const dateStr = formatDayString(day);
              const data = getDayData(dateStr);
              const fleetAnalysis = monthFleetConflictsMap.get(dateStr);
              const hasConflict = fleetAnalysis?.overallStatus === 'conflict';
              const hasTightStock = fleetAnalysis?.overallStatus === 'tight';
              const isSelected = selectedDateStr === dateStr;
              const isToday = dateStr === todayStr;

              let isDimmed = false;
              if (statusFilter === 'confirmed' && data.confirmedCount === 0) isDimmed = true;
              if (statusFilter === 'pending' && data.pendingCount === 0) isDimmed = true;
              if (statusFilter === 'available' && !data.isAvailable) isDimmed = true;
              if (statusFilter === 'conflicts' && (!fleetAnalysis || fleetAnalysis.overallStatus === 'clear')) {
                isDimmed = true;
              }

              return (
                <div
                  key={dateStr}
                  onClick={() => setSelectedDateStr(dateStr)}
                  className={`min-h-[80px] sm:min-h-[104px] p-2 sm:p-2.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between select-none relative overflow-hidden group ${
                    isSelected
                      ? 'bg-[#273668] text-white border-[#273668] shadow-[0_12px_24px_-10px_rgba(39,54,104,0.45)] z-10'
                      : isToday
                      ? 'bg-[#EBF3FC] border-[#2B5C8F] ring-2 ring-[#9CC8EC]'
                      : isDimmed
                      ? 'opacity-35 bg-[#F4F8FE] border-[#5C6CA8]/10'
                      : hasConflict
                      ? 'bg-[#FDF0EB] border-[#DC2626]/55 hover:border-[#DC2626]'
                      : data.confirmedCount > 0
                      ? 'bg-[#EFEAF9] border-[#C3B4EE] hover:border-[#4E458E]'
                      : data.pendingCount > 0
                      ? 'bg-[#FCE4D8]/60 border-[#F7B89B] hover:border-[#B55432]'
                      : data.hasBuffer
                      ? 'bg-[#EBF3FC] border-[#9CC8EC]/70 hover:border-[#2B5C8F]'
                      : 'bg-white border-[#5C6CA8]/16 hover:border-[#4E458E]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className={`text-xs sm:text-sm font-extrabold tabular-nums ${isSelected ? 'text-white' : isToday ? 'text-[#2B5C8F]' : 'text-[#18203B]'}`}>
                        {day}
                      </span>
                      {isToday && (
                        <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-[#273668] text-white'}`}>
                          Today
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {hasConflict && (
                        <AlertTriangle
                          className={`w-3 h-3 ${isSelected ? 'text-[#FDE2D4]' : 'text-[#DC2626]'}`}
                          aria-label="Fleet or schedule conflict"
                        />
                      )}
                      {!hasConflict && hasTightStock && (
                        <span
                          className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[#FDE2D4]' : 'bg-[#D97706]'}`}
                          title="Tight Equipment Stock"
                        />
                      )}
                      {data.confirmedCount > 0 && (
                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[#F7B89B]' : 'bg-[#4E458E]'}`} title="Confirmed Event" />
                      )}
                      {data.pendingCount > 0 && (
                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : 'bg-[#D96D4B]'}`} title="Pending Inquiry" />
                      )}
                      {data.hasBuffer && (
                        <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white/75' : 'bg-[#2B5C8F]'}`} title="Buffer Day" />
                      )}
                    </div>
                  </div>

                  <div className="space-y-1 my-auto">
                    {data.dayBookings.slice(0, 2).map((b) => {
                      const color = getEventTypeColor(b.eventType);
                      return (
                        <div
                          key={b.id}
                          className={`text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-md font-semibold truncate flex items-center gap-1 ${
                            isSelected
                              ? 'bg-white/15 text-white border border-white/25'
                              : `${color.bg} ${color.text} border ${color.border}`
                          }`}
                          title={`${b.clientName} - ${b.eventType.replace('_', ' ')}`}
                        >
                          <span className="truncate">{b.clientName}</span>
                        </div>
                      );
                    })}

                    {data.dayCalEvents.slice(0, 1).map((e) => (
                      <div
                        key={e.id}
                        className={`text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-md font-semibold truncate flex items-center gap-1 ${
                          isSelected
                            ? 'bg-white/15 text-white border border-white/25'
                            : 'bg-[#EBF3FC] text-[#2B5C8F] border border-[#9CC8EC]/60'
                        }`}
                        title={e.title}
                      >
                        <span className="truncate">{e.title}</span>
                      </div>
                    ))}

                    {data.dayBookings.length > 2 && (
                      <span className={`text-[9px] font-mono tabular-nums block pl-0.5 ${isSelected ? 'text-white/85' : 'text-[#566085]'}`}>
                        +{data.dayBookings.length - 2} more
                      </span>
                    )}

                    {data.hasBuffer && data.dayBookings.length === 0 && (
                      <div
                        className={`text-[9px] px-1.5 py-0.5 rounded-md border flex items-center gap-1 ${
                          isSelected
                            ? 'bg-white/15 text-white border-white/25'
                            : 'bg-white/80 text-[#2B5C8F] border-[#9CC8EC]/50'
                        }`}
                      >
                        <Shield className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">Buffer</span>
                      </div>
                    )}

                    {data.isAvailable && (
                      <div className={`hidden sm:block text-[9px] text-center font-medium ${isSelected ? 'text-white/80' : 'text-[#566085]/70'}`}>
                        Open
                      </div>
                    )}
                  </div>

                  {(firstDayIndex + day - 1) % 7 === 0 || (firstDayIndex + day - 1) % 7 === 6 ? (
                    <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${isSelected ? 'bg-[#F7B89B]' : 'bg-[#C3B4EE]/60'}`} />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side Detail Drawer */}
        <div className="lg:col-span-4 p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-[0_18px_40px_-24px_rgba(56,72,128,0.2)] flex flex-col justify-between space-y-5">
          {selectedDateStr && selectedDayInfo ? (
            <div className="space-y-4">
              <div className="pb-4 border-b border-[#5C6CA8]/14 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#4E458E]">
                    Day Production Schedule
                  </span>
                  <span className="text-xs font-mono tabular-nums font-bold text-[#566085]">
                    {selectedDateStr}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-extrabold text-[#18203B] font-['Syne']">
                  {new Date(selectedDateStr + 'T00:00:00').toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </h3>

                <div className="pt-1 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    {selectedDayInfo.confirmedCount > 0 ? (
                      <span className="text-xs font-bold text-[#4E458E] flex items-center gap-1.5 tabular-nums">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{selectedDayInfo.confirmedCount} Confirmed Event{selectedDayInfo.confirmedCount > 1 ? 's' : ''}</span>
                      </span>
                    ) : selectedDayInfo.hasBuffer ? (
                      <span className="text-xs font-semibold text-[#2B5C8F] flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Protected Buffer ({selectedDayInfo.bufferInfo?.reason || 'Rigging'})</span>
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#2B5C8F] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>100% Open for Booking</span>
                      </span>
                    )}

                    {selectedDayInfo.pendingCount > 0 && (
                      <span className="text-xs font-semibold text-[#B55432] tabular-nums">
                        · {selectedDayInfo.pendingCount} Pending Inquiry
                      </span>
                    )}
                  </div>

                  {selectedDayInfo.confirmedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const confirmedBookings = selectedDayInfo.dayBookings.filter((b) => b.status === 'confirmed');
                        const bookedCalEvents = selectedDayInfo.dayCalEvents.filter((e) => e.status === 'booked');
                        setDeleteDateModalTarget({
                          dateStr: selectedDateStr,
                          confirmedBookings,
                          bookedCalEvents,
                        });
                      }}
                      className="btn-effect-peach px-3 py-1 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      title="Remove confirmed reservations on this date"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear Confirmed Date</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 3D Day Production Rig Summary Preview */}
              <Summary3DPreview
                mode={
                  selectedDayInfo.confirmedCount > 0
                    ? selectedDayInfo.dayBookings[0]?.eventType || 'confirmed'
                    : selectedDayInfo.pendingCount > 0
                    ? 'pending'
                    : 'summary'
                }
                scaleFactor={1 + Math.min(0.15, (selectedDayInfo.confirmedCount + selectedDayInfo.pendingCount) * 0.06)}
                label={selectedDayInfo.confirmedCount > 0 ? '3D Dispatch Rig' : '3D Slot Ready'}
                sublabel={selectedDateStr}
                heightClass="h-32 sm:h-36"
              />

              {/* Drawer Mode Switcher: Schedule vs Equipment Conflicts */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#EBF3FC] border border-[#5C6CA8]/16">
                <button
                  type="button"
                  onClick={() => setDrawerTab('schedule')}
                  className={`min-h-[38px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    drawerTab === 'schedule'
                      ? 'bg-white text-[#18203B] shadow-xs'
                      : 'text-[#566085] hover:text-[#18203B]'
                  }`}
                >
                  <CalendarIcon className="w-3.5 h-3.5 text-[#4E458E]" />
                  <span className="tabular-nums">
                    Schedule ({selectedDayInfo.dayBookings.length + selectedDayInfo.dayCalEvents.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('fleet')}
                  className={`min-h-[38px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    drawerTab === 'fleet'
                      ? 'bg-white text-[#18203B] shadow-xs'
                      : 'text-[#566085] hover:text-[#18203B]'
                  }`}
                >
                  <Boxes
                    className={`w-3.5 h-3.5 ${
                      selectedDayFleetSummary?.overallStatus === 'conflict'
                        ? 'text-[#DC2626]'
                        : selectedDayFleetSummary?.overallStatus === 'tight'
                        ? 'text-[#D97706]'
                        : 'text-[#2B5C8F]'
                    }`}
                  />
                  <span className="tabular-nums">
                    Fleet &amp; Conflicts
                    {selectedDayFleetSummary &&
                      selectedDayFleetSummary.conflictCount + selectedDayFleetSummary.tightCount > 0 &&
                      ` (${selectedDayFleetSummary.conflictCount + selectedDayFleetSummary.tightCount})`}
                  </span>
                </button>
              </div>

              {/* Fleet & Equipment Conflicts View */}
              {drawerTab === 'fleet' && selectedDayFleetSummary && (
                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 text-xs">
                  {/* Conflict Status Banner */}
                  <div
                    className={`p-3.5 rounded-2xl border flex items-start gap-2.5 ${
                      selectedDayFleetSummary.overallStatus === 'conflict'
                        ? 'bg-[#FDF0EB] border-[#E89B82] text-[#B83B28]'
                        : selectedDayFleetSummary.overallStatus === 'tight'
                        ? 'bg-[#FEF6E6] border-[#F3C677] text-[#9A5B13]'
                        : 'bg-[#E3F5EE] border-[#96D7BE] text-[#1E6B52]'
                    }`}
                  >
                    {selectedDayFleetSummary.overallStatus === 'clear' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-bold">
                        {selectedDayFleetSummary.overallStatus === 'conflict'
                          ? 'Equipment or Schedule Conflict Detected'
                          : selectedDayFleetSummary.overallStatus === 'tight'
                          ? 'High Equipment Demand / Tight Buffer'
                          : 'Fleet Capacity Clear'}
                      </p>
                      <p className="text-[11px] opacity-90">
                        {selectedDayFleetSummary.activeAndBufferBookings.length === 0
                          ? 'No active events or buffer holds consuming depot gear on this date.'
                          : `${selectedDayFleetSummary.activeAndBufferBookings.length} active or rigging-buffer reservation(s) evaluated against depot stock.`}
                      </p>
                    </div>
                  </div>

                  {/* Overlapping Schedule Collisions */}
                  {selectedDayFleetSummary.scheduleConflicts.map(({ booking, conflict }) => (
                    <div
                      key={`conflict-${booking.id}`}
                      className="p-3.5 rounded-2xl bg-white border border-[#E89B82] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#B83B28] tabular-nums">
                          {booking.referenceNumber} · {conflict.badgeText}
                        </span>
                        <span className="uppercase text-[10px] font-bold text-[#B55432]">
                          {conflict.severity}
                        </span>
                      </div>
                      <p className="font-semibold text-[#18203B]">{booking.clientName}</p>
                      <p className="text-[11px] text-[#566085] leading-relaxed">{conflict.summary}</p>
                      <p className="text-[11px] text-[#4E458E] font-medium">{conflict.recommendation}</p>
                      {onOpenBookingDetails && (
                        <button
                          type="button"
                          onClick={() => onOpenBookingDetails(booking)}
                          className="btn-effect-magnetic-outline px-3 py-1.5 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect Booking</span>
                        </button>
                      )}
                    </div>
                  ))}

                  {/* Committed Equipment Breakdown vs Warehouse Total */}
                  {selectedDayFleetSummary.equipmentLoads.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#566085]">
                        Committed Fleet Load ({selectedDateStr})
                      </p>
                      {selectedDayFleetSummary.equipmentLoads.map((load) => (
                        <div
                          key={load.categoryKey}
                          className="p-3 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/16 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#18203B] truncate">{load.label}</span>
                            <span
                              className={`font-mono tabular-nums font-bold ${
                                load.status === 'conflict'
                                  ? 'text-[#DC2626]'
                                  : load.status === 'tight'
                                  ? 'text-[#D97706]'
                                  : 'text-[#1E6B52]'
                              }`}
                            >
                              {load.committedUnits} / {load.totalWarehouseUnits} units
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-white overflow-hidden border border-[#5C6CA8]/14">
                            <div
                              className={`h-full rounded-full transition-all ${
                                load.status === 'conflict'
                                  ? 'bg-[#DC2626]'
                                  : load.status === 'tight'
                                  ? 'bg-[#D97706]'
                                  : 'bg-[#2B5C8F]'
                              }`}
                              style={{
                                width: `${Math.min(100, Math.round((load.committedUnits / Math.max(1, load.totalWarehouseUnits)) * 100))}%`,
                              }}
                            />
                          </div>
                          <p className="text-[11px] text-[#566085] leading-snug">
                            Assigned: {load.bookingsInvolved.map((b) => `${b.clientName} (${b.overlapType === 'buffer_window' ? 'Rigging Buffer' : b.referenceNumber})`).join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-5 rounded-2xl bg-[#F4F8FE] text-center text-[#566085]">
                      100% of marquee, truss, LED, sound, and generator stock is free on {selectedDateStr}.
                    </div>
                  )}
                </div>
              )}

              {/* Scheduled Events List */}
              {drawerTab === 'schedule' && (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {selectedDayInfo.dayBookings.map((b) => {
                  const color = getEventTypeColor(b.eventType);
                  const balance = b.balanceDue !== undefined ? b.balanceDue : (b.estimatedTotal || 0) - (b.amountPaid || 0);

                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/16 space-y-3 hover:border-[#4E458E]/40 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs">
                            <span className="font-mono font-bold text-[#4E458E] tabular-nums">
                              {b.referenceNumber}
                            </span>
                            <span className="text-[#566085]">·</span>
                            <span className={`font-semibold capitalize ${color.text}`}>
                              {b.eventType.replace('_', ' ')}
                            </span>
                          </div>
                          <h4 className="font-bold text-[#18203B] text-sm mt-0.5">{b.clientName}</h4>
                        </div>

                        <span
                          className={`text-[11px] font-bold uppercase ${
                            b.status === 'confirmed' ? 'text-[#2B5C8F]' : 'text-[#B55432]'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-[#566085]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-[#4E458E] shrink-0" />
                          <span className="truncate">{b.location}</span>
                        </div>
                        <div className="flex items-center gap-1.5 tabular-nums">
                          <Users className="w-3.5 h-3.5 text-[#2B5C8F] shrink-0" />
                          <span>{b.guestCount} Guests</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-2 border-t border-[#5C6CA8]/14 tabular-nums">
                        <span className="text-[#566085]">Total Contract</span>
                        <span className="font-mono font-bold text-[#18203B]">{formatUGX(b.estimatedTotal)}</span>
                      </div>

                      {balance > 0 && (
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="text-[#566085]">Balance Due</span>
                          <span className="font-mono font-bold text-[#B55432]">{formatUGX(balance)}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                        {b.status !== 'confirmed' ? (
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(b.id, 'confirmed')}
                            className="tactile-pill-btn flex-1 py-1.5 text-xs flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Confirm</span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                updateBookingStatus(b.id, 'pending');
                                showToast(
                                  'Date Unconfirmed',
                                  `Booking for ${b.clientName} moved back to pending inquiry.`,
                                  'info'
                                );
                              }}
                              className="btn-effect-glass-3d px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              title="Unconfirm booking & release date"
                            >
                              <RotateCcw className="w-3.5 h-3.5 text-[#4E458E]" />
                              <span>Unconfirm</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteSingleModalTarget(b)}
                              className="btn-effect-peach px-2.5 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              title="Delete confirmed booking"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Date</span>
                            </button>
                          </>
                        )}

                        <a
                          href={`https://wa.me/${b.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                            `Hello ${b.clientName}, SBL Events confirming schedule for your ${b.eventType.replace('_', ' ')} on ${b.eventDate}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-effect-magnetic-outline px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#2B5C8F]" />
                          <span>WhatsApp</span>
                        </a>

                        {onOpenBookingDetails && (
                          <button
                            type="button"
                            onClick={() => onOpenBookingDetails(b)}
                            className="p-2 rounded-full bg-white hover:bg-[#EFEAF9] text-[#4E458E] border border-[#5C6CA8]/20 cursor-pointer"
                            title="View Full Booking Summary"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {selectedDayInfo.dayCalEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-4 rounded-2xl bg-[#EFEAF9]/70 border border-[#C3B4EE]/60 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#4E458E] uppercase tracking-wide">
                        {evt.status.replace('_', ' ')}
                      </span>
                      <HoldToDeleteButton
                        onConfirmDelete={() => deleteCalendarEvent(evt.id)}
                        compact
                        idleLabel="Hold to Remove"
                        holdingLabel="Removing..."
                        title="Press and hold to remove custom date hold"
                      />
                    </div>
                    <h4 className="font-bold text-[#18203B] text-sm">{evt.title}</h4>
                    <p className="text-xs text-[#566085]">{evt.location}</p>
                  </div>
                ))}

                {selectedDayInfo.dayBookings.length === 0 && selectedDayInfo.dayCalEvents.length === 0 && (
                  <div className="text-center py-6 px-4 rounded-2xl bg-[#F4F8FE] space-y-3">
                    <div className="w-10 h-10 rounded-full bg-[#EFEAF9] text-[#4E458E] mx-auto flex items-center justify-center">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#18203B] text-sm">No Events Booked for this Day</h4>
                      <p className="text-xs text-[#566085] mt-1 max-w-xs mx-auto">
                        Open in depot schedule for mega tent rigging, sound, and lighting deployment.
                      </p>
                    </div>
                    {onOpenManualBooking && (
                      <button
                        type="button"
                        onClick={onOpenManualBooking}
                        className="tactile-pill-btn px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Book {selectedDateStr}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
              )}
            </div>
          ) : (
            <div className="text-center py-16 text-[#566085] text-xs">
              Select any day on the monthly grid to view production and booking details.
            </div>
          )}

          {/* Dispatch Hotline Footer */}
          <div className="p-3.5 rounded-2xl bg-[#EBF3FC] flex items-center justify-between text-xs text-[#566085]">
            <span className="font-semibold">Dispatch Hub: Lwengo Depot</span>
            <span className="font-mono text-[#2B5C8F] font-bold tabular-nums">+256 752 420 911</span>
          </div>
        </div>
      </div>

      {/* MODAL: DELETE ALL CONFIRMED BOOKINGS FOR DATE (Hold-to-Delete Protected) */}
      <AnimatePresence>
        {deleteDateModalTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md"
            onClick={() => setDeleteDateModalTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#F9FBFF] border border-[#5C6CA8]/25 rounded-3xl p-6 shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)] text-[#18203B] space-y-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#5C6CA8]/14 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#FCE4D8] text-[#B55432] flex items-center justify-center shrink-0">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#B55432]">
                      Calendar Schedule Management
                    </span>
                    <h3 className="text-base font-extrabold text-[#18203B] font-['Syne']">
                      Delete Confirmed Date?
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteDateModalTarget(null)}
                  className="p-1.5 rounded-xl bg-white hover:bg-[#EBF3FC] text-[#566085] hover:text-[#18203B] cursor-pointer border border-[#5C6CA8]/16"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#F4F8FE] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#566085] font-bold">Target Date</span>
                  <span className="font-mono font-bold text-[#4E458E] tabular-nums">
                    {deleteDateModalTarget.dateStr}
                  </span>
                </div>
                <div className="text-[#566085] leading-relaxed">
                  You are removing <strong className="text-[#18203B] tabular-nums">{deleteDateModalTarget.confirmedBookings.length} confirmed booking(s)</strong>
                  {deleteDateModalTarget.bookedCalEvents.length > 0 && ` and ${deleteDateModalTarget.bookedCalEvents.length} calendar hold(s)`}.
                </div>

                <div className="mt-2 space-y-1.5 max-h-36 overflow-y-auto">
                  {deleteDateModalTarget.confirmedBookings.map((b) => (
                    <div key={b.id} className="p-2.5 rounded-xl bg-white border border-[#5C6CA8]/14 flex items-center justify-between">
                      <span className="font-bold text-[#18203B] truncate max-w-[180px]">{b.clientName}</span>
                      <span className="font-mono text-[#4E458E] font-bold text-xs tabular-nums">{formatUGX(b.estimatedTotal)}</span>
                    </div>
                  ))}
                  {deleteDateModalTarget.bookedCalEvents.map((e) => (
                    <div key={e.id} className="p-2.5 rounded-xl bg-white border border-[#5C6CA8]/14 flex items-center justify-between">
                      <span className="font-bold text-[#18203B] truncate">{e.title}</span>
                      <span className="text-[11px] text-[#2B5C8F] font-semibold">Custom Hold</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FCE4D8] text-[#B55432] text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  Press and hold below to permanently release this calendar date.
                </p>
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeleteDateModalTarget(null)}
                  className="btn-effect-magnetic-outline px-4 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <HoldToDeleteButton
                  fullWidth
                  idleLabel="Hold to Clear Date"
                  holdingLabel="Clearing..."
                  onConfirmDelete={() => {
                    const count = deleteDateModalTarget.confirmedBookings.length + deleteDateModalTarget.bookedCalEvents.length;
                    deleteDateModalTarget.confirmedBookings.forEach((b) => deleteBooking(b.id));
                    deleteDateModalTarget.bookedCalEvents.forEach((e) => deleteCalendarEvent(e.id));
                    showToast(
                      'Confirmed Date Deleted',
                      `Removed ${count} reservation(s) on ${deleteDateModalTarget.dateStr}. Date is now open.`,
                      'warning'
                    );
                    setDeleteDateModalTarget(null);
                  }}
                  className="flex-1"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: DELETE INDIVIDUAL CONFIRMED BOOKING (Hold-to-Delete Protected) */}
      <AnimatePresence>
        {deleteSingleModalTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md"
            onClick={() => setDeleteSingleModalTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#F9FBFF] border border-[#5C6CA8]/25 rounded-3xl p-6 shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)] text-[#18203B] space-y-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#5C6CA8]/14 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#FCE4D8] text-[#B55432] flex items-center justify-center shrink-0">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#B55432]">
                      Delete Confirmed Booking
                    </span>
                    <h3 className="text-base font-extrabold text-[#18203B] font-['Syne']">
                      Remove Booking &amp; Free Date
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteSingleModalTarget(null)}
                  className="p-1.5 rounded-xl bg-white hover:bg-[#EBF3FC] text-[#566085] hover:text-[#18203B] cursor-pointer border border-[#5C6CA8]/16"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#F4F8FE] space-y-2 text-xs">
                <div className="flex items-center justify-between tabular-nums">
                  <span className="font-mono text-[#4E458E] font-bold">
                    {deleteSingleModalTarget.referenceNumber}
                  </span>
                  <span className="text-[#18203B] font-extrabold font-mono">
                    {formatUGX(deleteSingleModalTarget.estimatedTotal)}
                  </span>
                </div>
                <h4 className="font-extrabold text-[#18203B] text-sm">
                  {deleteSingleModalTarget.clientName}
                </h4>
                <div className="text-[#566085] flex items-center gap-2 tabular-nums">
                  <span>{deleteSingleModalTarget.eventDate}</span>
                  <span>·</span>
                  <span className="capitalize">{deleteSingleModalTarget.eventType.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FCE4D8] text-[#B55432] text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  Press and hold below to remove this confirmed event and unlock the date on the calendar.
                </p>
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeleteSingleModalTarget(null)}
                  className="btn-effect-magnetic-outline px-4 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <HoldToDeleteButton
                  fullWidth
                  idleLabel="Hold to Delete Booking"
                  holdingLabel="Deleting..."
                  onConfirmDelete={() => {
                    deleteBooking(deleteSingleModalTarget.id);
                    showToast(
                      'Booking Deleted',
                      `Deleted confirmed booking for ${deleteSingleModalTarget.clientName} (${deleteSingleModalTarget.eventDate}).`,
                      'warning'
                    );
                    setDeleteSingleModalTarget(null);
                  }}
                  className="flex-1"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
