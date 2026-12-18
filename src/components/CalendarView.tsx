import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  COMPANY_CONTACT_INFO,
  eventsCalendarBannerImg,
  sblHallStageStockImg,
  kwanjulaRoyalStageImg,
} from '../data/mockData';
import { getBlockedDatesMap, getTodayDateString, isPastDate } from '../utils/bookingDateUtils';
import { GeometricHeroBanner } from './GeometricHeroBanner';
import { ScrollReveal, StaggerContainer, StaggerItem } from './ScrollReveal';
import { ParallaxTiltCard } from './DepthParallaxLayers';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Users,
  CheckCircle2,
  Plus,
  Sparkles,
  Ban,
  Clock,
  MessageCircle,
  ShieldCheck,
  Boxes,
  Search,
  ArrowRight,
  Truck,
  Check,
  List,
  Grid,
  Pencil,
} from 'lucide-react';
import { HoldToActionButton } from './HoldToActionButton';
import { HoldToDeleteButton } from './HoldToDeleteButton';

type CalendarStatusType = 'booked' | 'preparing' | 'teardown' | 'showcase' | 'available' | 'past';

export const CalendarView: React.FC = () => {
  const {
    calendarEvents,
    bookings,
    inventory,
    openBookingModal,
    bufferDaysBefore,
    bufferDaysAfter,
    isAdminLoggedIn,
    openCardEditor,
    deleteCalendarEvent,
    deleteInventoryItem,
    showToast,
  } = useApp();

  const todayStr = useMemo(() => getTodayDateString(), []);
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<string | null>(() => getTodayDateString());
  const [filterType, setFilterType] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'agenda'>('grid');

  const [invCategory, setInvCategory] = useState<string>('all');
  const [invSearch, setInvSearch] = useState<string>('');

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

  const categoriesList = useMemo(() => {
    const cats = new Set(inventory.map((item) => item.category));
    return ['all', ...Array.from(cats)];
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const matchCategory = invCategory === 'all' || item.category.toLowerCase() === invCategory.toLowerCase();
      const matchSearch =
        item.name.toLowerCase().includes(invSearch.toLowerCase()) ||
        item.specs.toLowerCase().includes(invSearch.toLowerCase()) ||
        item.category.toLowerCase().includes(invSearch.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [inventory, invCategory, invSearch]);

  const totalUnitsFleet = useMemo(() => inventory.reduce((acc, item) => acc + item.totalQuantity, 0), [inventory]);
  const availableUnitsFleet = useMemo(() => inventory.reduce((acc, item) => acc + item.availableQuantity, 0), [inventory]);
  const deployedUnitsFleet = totalUnitsFleet - availableUnitsFleet;

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(null);
  };

  const goToCurrent = () => {
    const now = new Date();
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDay(getTodayDateString());
  };

  const formatDayString = (day: number) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const getEventsForDay = (day: number) => {
    const dateStr = formatDayString(day);
    return calendarEvents.filter((evt) => {
      if (filterType !== 'all' && evt.eventType !== filterType) return false;
      return evt.startDate <= dateStr && evt.endDate >= dateStr;
    });
  };

  const getDayStatusInfo = (dateStr: string, day: number) => {
    const isPast = isPastDate(dateStr);
    const evts = getEventsForDay(day);
    const blockedInfo = blockedDatesMap.get(dateStr);
    const hasShowcase = evts.some((e) => e.status === 'public_showcase' || e.status === 'tentative');

    let statusType: CalendarStatusType = 'available';
    let statusLabel = 'Available';
    let shortLabel = 'Open';
    let badgeBg = 'bg-[#E3F5EE] text-[#1E6B52] border border-[#96D7BE]';
    let cellBg = 'bg-white/85 border-[#5C6CA8]/16 hover:border-[#4E458E]/50 hover:bg-[#EBF3FC] text-[#18203B]';
    let dotColor = 'bg-emerald-500';

    if (isPast) {
      statusType = 'past';
      statusLabel = 'Past Date';
      shortLabel = 'Past';
      badgeBg = 'bg-slate-100 text-[#566085]/70 border border-slate-200';
      cellBg = 'bg-white/45 border-[#5C6CA8]/10 text-[#566085]/60 opacity-65';
      dotColor = 'bg-[#566085]/40';
    } else if (blockedInfo?.isEventDay) {
      statusType = 'booked';
      statusLabel = 'Booked (Live Event)';
      shortLabel = 'Booked';
      badgeBg = 'bg-[#FCE4D8] text-[#B55432] border border-[#F7B89B] font-bold';
      cellBg = 'bg-[#FCE4D8]/55 border-[#F7B89B] hover:border-[#C45E37] text-[#18203B] shadow-sm';
      dotColor = 'bg-[#C45E37] ring-2 ring-[#F7B89B]/50';
    } else if (blockedInfo?.isBufferDay && blockedInfo?.isBufferBefore) {
      statusType = 'preparing';
      statusLabel = 'Preparing (Rigging & Setup)';
      shortLabel = 'Rigging';
      badgeBg = 'bg-[#EFEAF9] text-[#4E458E] border border-[#C3B4EE] font-semibold';
      cellBg = 'bg-[#EFEAF9]/60 border-[#C3B4EE]/60 hover:border-[#4E458E] text-[#18203B]';
      dotColor = 'bg-[#4E458E]';
    } else if (blockedInfo?.isBufferDay && blockedInfo?.isBufferAfter) {
      statusType = 'teardown';
      statusLabel = 'Teardown / Strike Buffer';
      shortLabel = 'Strike';
      badgeBg = 'bg-[#EBF3FC] text-[#2B5C8F] border border-[#9CC8EC] font-semibold';
      cellBg = 'bg-[#EBF3FC]/60 border-[#9CC8EC]/60 hover:border-[#2B5C8F] text-[#18203B]';
      dotColor = 'bg-[#2B5C8F]';
    } else if (hasShowcase) {
      statusType = 'showcase';
      statusLabel = 'Showcase / Inquiry';
      shortLabel = 'Showcase';
      badgeBg = 'bg-[#EFEAF9] text-[#4E458E] border border-[#C3B4EE] font-semibold';
      cellBg = 'bg-white border-[#C3B4EE] hover:border-[#4E458E] text-[#18203B]';
      dotColor = 'bg-[#9E8CE0]';
    }

    return {
      statusType,
      statusLabel,
      shortLabel,
      badgeBg,
      cellBg,
      dotColor,
      blockedInfo,
      events: evts,
      isPast,
    };
  };

  const monthStats = useMemo(() => {
    let bookedCount = 0;
    let preparingCount = 0;
    let teardownCount = 0;
    let showcaseCount = 0;
    let availableCount = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = formatDayString(d);
      const blocked = blockedDatesMap.get(dateStr);
      const evts = calendarEvents.filter((e) => e.startDate <= dateStr && e.endDate >= dateStr);
      if (blocked?.isEventDay) bookedCount++;
      else if (blocked?.isBufferBefore) preparingCount++;
      else if (blocked?.isBufferAfter) teardownCount++;
      else if (evts.some((e) => e.status === 'public_showcase' || e.status === 'tentative')) showcaseCount++;
      else availableCount++;
    }

    return { bookedCount, preparingCount, teardownCount, showcaseCount, availableCount };
  }, [daysInMonth, month, year, blockedDatesMap, calendarEvents]);

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyPrefixDays = Array.from({ length: firstDayIndex }, (_, i) => i);

  const selectedDayEvents = selectedDay
    ? calendarEvents.filter((e) => e.startDate <= selectedDay && e.endDate >= selectedDay)
    : [];

  const selectedDayBlockedInfo = selectedDay ? blockedDatesMap.get(selectedDay) : undefined;

  return (
    <div id="calendar-view" className="w-full overflow-x-clip pb-28 space-y-16 sm:space-y-20 text-[#18203B]">
      {/* 1. HERO BANNER */}
      <GeometricHeroBanner
        badgeText="Live Production Dispatch & Availability Schedule"
        badgeIcon={<CalendarIcon className="w-4 h-4 text-[#2B5C8F]" />}
        accentHeading="DISPATCH & FIXTURES"
        primaryHeading="EVENT SCHEDULE CALENDAR"
        description="Verify confirmed wedding dates, Kwanjula bookings, corporate fixtures, and open warehouse dispatch slots. Check real-time date availability and reserve your setup."
        mainImage={eventsCalendarBannerImg}
        secondaryImage={sblHallStageStockImg}
        tertiaryImage={kwanjulaRoyalStageImg}
        bgPatternImage={eventsCalendarBannerImg}
        primaryCta={{
          label: 'Reserve Event Date',
          onClick: () => openBookingModal(),
          icon: <Plus className="w-4 h-4" />,
        }}
        secondaryCta={{
          label: 'WhatsApp Date Check',
          href: COMPANY_CONTACT_INFO.whatsappUrl,
          isExternal: true,
          variant: 'whatsapp',
          icon: <MessageCircle className="w-4 h-4" />,
        }}
        customSlot={
          <div className="p-3.5 rounded-2xl bg-white/90 backdrop-blur-md border border-[#5C6CA8]/20 text-xs text-[#566085] flex items-center gap-3 shadow-sm">
            <ShieldCheck className="w-5 h-5 text-[#4E458E] shrink-0" />
            <span>
              <strong className="text-[#18203B]">Smart Buffer Protection:</strong> Dates include automated pre-event rigging and post-event strike buffers.
            </span>
          </div>
        }
        stats={[
          { value: `${calendarEvents.length}`, label: 'Confirmed Fixtures' },
          { value: `${availableUnitsFleet}`, label: 'Available Fleet Items' },
          { value: '24/7', label: 'Emergency Support' },
        ]}
      />

      {/* Main Container */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        {/* Main Calendar Card */}
        <ScrollReveal id="calendar-schedule-card" className="bg-white/92 border border-[#5C6CA8]/20 rounded-3xl p-5 sm:p-8 shadow-[0_24px_60px_-24px_rgba(56,72,128,0.22)] space-y-6" yOffset={24}>
          {/* Calendar Top Control Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-6 border-b border-[#5C6CA8]/14">
            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em] flex items-center gap-2">
                <span>{monthNames[month]}</span>
                <span className="text-[#4E458E]">{year}</span>
              </h2>

              <div className="flex items-center gap-2">
                <button
                  onClick={goToCurrent}
                  className="btn-effect-glass-3d text-xs px-3.5 py-2 cursor-pointer"
                >
                  Today ({todayStr})
                </button>

                <div className="flex items-center gap-1 border border-[#5C6CA8]/18 rounded-xl p-1 bg-[#EBF3FC]/70">
                  <button
                    onClick={prevMonth}
                    className="p-1.5 rounded-lg text-[#566085] hover:text-[#18203B] hover:bg-white transition-colors cursor-pointer"
                    title="Previous Month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={nextMonth}
                    className="p-1.5 rounded-lg text-[#566085] hover:text-[#18203B] hover:bg-white transition-colors cursor-pointer"
                    title="Next Month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center p-1 rounded-xl bg-[#EBF3FC]/80 border border-[#5C6CA8]/18">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-[#4E458E] text-white font-semibold shadow-sm'
                      : 'text-[#566085] hover:text-[#18203B]'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Month Grid</span>
                </button>
                <button
                  onClick={() => setViewMode('agenda')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'agenda'
                      ? 'bg-[#4E458E] text-white font-semibold shadow-sm'
                      : 'text-[#566085] hover:text-[#18203B]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>Agenda List</span>
                </button>
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="text-xs bg-[#EBF3FC]/70 text-[#18203B] border border-[#5C6CA8]/20 rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#4E458E]"
              >
                <option value="all">All Event Types</option>
                <option value="wedding">Weddings</option>
                <option value="corporate">Corporate Galas</option>
                <option value="concert_festival">Concerts & Festivals</option>
                <option value="tent_lending_b2b">B2B Tent Lending</option>
                <option value="cultural_religious">Kwanjula & Cultural</option>
              </select>
            </div>
          </div>

          {/* STATUS LEGEND BAR */}
          <div className="p-4 rounded-2xl bg-[#EBF3FC]/60 border border-[#5C6CA8]/16 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E458E] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Live Schedule Status Filters</span>
              </span>
              <span className="text-[11px] text-[#566085] hidden sm:inline">
                Tap any status to filter calendar dates
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer border ${
                  statusFilter === 'all'
                    ? 'btn-effect-shimmer font-semibold'
                    : 'bg-white hover:bg-[#EFEAF9] text-[#566085] border-[#5C6CA8]/18'
                }`}
              >
                <span>All Days ({daysInMonth})</span>
              </button>

              <button
                onClick={() => setStatusFilter(statusFilter === 'booked' ? 'all' : 'booked')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer border ${
                  statusFilter === 'booked'
                    ? 'btn-effect-peach font-semibold'
                    : 'bg-white text-[#18203B] border-[#F7B89B] hover:bg-[#FCE4D8]/60'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#C45E37] shrink-0" />
                <span>Booked ({monthStats.bookedCount})</span>
              </button>

              <button
                onClick={() => setStatusFilter(statusFilter === 'preparing' ? 'all' : 'preparing')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer border ${
                  statusFilter === 'preparing'
                    ? 'btn-effect-shimmer font-semibold'
                    : 'bg-white text-[#18203B] border-[#C3B4EE] hover:bg-[#EFEAF9]/60'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#4E458E] shrink-0" />
                <span>Rigging Buffer ({monthStats.preparingCount})</span>
              </button>

              <button
                onClick={() => setStatusFilter(statusFilter === 'teardown' ? 'all' : 'teardown')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer border ${
                  statusFilter === 'teardown'
                    ? 'btn-effect-shimmer font-semibold'
                    : 'bg-white text-[#566085] border-[#9CC8EC] hover:text-[#18203B]'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#2B5C8F] shrink-0" />
                <span>Strike ({monthStats.teardownCount})</span>
              </button>

              <button
                onClick={() => setStatusFilter(statusFilter === 'available' ? 'all' : 'available')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer border ${
                  statusFilter === 'available'
                    ? 'btn-effect-shimmer font-semibold'
                    : 'bg-white text-[#18203B] border-[#96D7BE] hover:bg-[#E3F5EE]/70'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span>Available ({monthStats.availableCount})</span>
              </button>

              {monthStats.showcaseCount > 0 && (
                <button
                  onClick={() => setStatusFilter(statusFilter === 'showcase' ? 'all' : 'showcase')}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer border ${
                    statusFilter === 'showcase'
                      ? 'btn-effect-shimmer font-semibold'
                      : 'bg-white text-[#4E458E] border-[#C3B4EE]'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-[#9E8CE0] shrink-0" />
                  <span>Showcase ({monthStats.showcaseCount})</span>
                </button>
              )}
            </div>
          </div>

          {/* VIEW MODE 1: MONTH GRID */}
          {viewMode === 'grid' && (
            <div className="space-y-3">
              <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-[10px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[#566085] pb-1">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="py-1.5 rounded-lg bg-[#EBF3FC] border border-[#5C6CA8]/14">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
                {emptyPrefixDays.map((_, idx) => (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[68px] sm:min-h-[108px] md:min-h-[120px] rounded-xl sm:rounded-2xl bg-[#EBF3FC]/40 border border-[#5C6CA8]/08 opacity-50 pointer-events-none"
                  />
                ))}

                {daysArray.map((day) => {
                  const dateStr = formatDayString(day);
                  const statusInfo = getDayStatusInfo(dateStr, day);
                  const isSelected = selectedDay === dateStr;
                  const isToday = dateStr === todayStr;

                  const isStatusMatch =
                    statusFilter === 'all' ||
                    (statusFilter === 'booked' && statusInfo.statusType === 'booked') ||
                    (statusFilter === 'preparing' && statusInfo.statusType === 'preparing') ||
                    (statusFilter === 'teardown' && statusInfo.statusType === 'teardown') ||
                    (statusFilter === 'available' && statusInfo.statusType === 'available') ||
                    (statusFilter === 'showcase' && statusInfo.statusType === 'showcase');

                  return (
                    <div
                      key={`day-${day}`}
                      data-date={dateStr}
                      onClick={() => setSelectedDay(dateStr)}
                      className={`min-h-[68px] sm:min-h-[108px] md:min-h-[120px] rounded-xl sm:rounded-2xl p-2 sm:p-2.5 border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#4E458E] bg-[#EFEAF9] ring-2 ring-[#C3B4EE] shadow-lg scale-[1.02] z-10'
                          : isToday
                          ? 'border-[#2B5C8F] bg-[#EBF3FC] ring-2 ring-[#9CC8EC]'
                          : isStatusMatch
                          ? statusInfo.cellBg
                          : 'opacity-30 bg-white/50 border-[#5C6CA8]/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className={`text-xs sm:text-sm font-bold ${isSelected ? 'text-[#4E458E]' : isToday ? 'text-[#2B5C8F]' : 'text-[#18203B]'}`}>
                            {day}
                          </span>
                          {isToday && (
                            <span className="hidden md:inline-block text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#273668] text-white">
                              Today
                            </span>
                          )}
                        </div>

                        <div className="flex items-center">
                          <span className="sm:hidden">
                            <span className={`inline-block w-2 h-2 rounded-full ${statusInfo.dotColor}`} />
                          </span>
                          <span className={`hidden sm:inline-block text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-md ${statusInfo.badgeBg}`}>
                            {statusInfo.shortLabel}
                          </span>
                        </div>
                      </div>

                      <div className="mt-1 space-y-1 overflow-hidden">
                        <div className="sm:hidden">
                          {statusInfo.statusType === 'booked' && (
                            <div className="text-[8px] font-bold text-[#B55432] truncate bg-[#FCE4D8] rounded px-1 py-0.5">
                              Booked
                            </div>
                          )}
                          {statusInfo.statusType === 'preparing' && (
                            <div className="text-[8px] font-semibold text-[#4E458E] truncate bg-[#EFEAF9] rounded px-1 py-0.5">
                              Rigging
                            </div>
                          )}
                          {statusInfo.statusType === 'teardown' && (
                            <div className="text-[8px] font-medium text-[#2B5C8F] truncate bg-[#EBF3FC] rounded px-1 py-0.5">
                              Strike
                            </div>
                          )}
                          {statusInfo.statusType === 'available' && !statusInfo.isPast && (
                            <div className="text-[8px] font-medium text-[#1E6B52] truncate flex items-center justify-center">
                              Open
                            </div>
                          )}
                        </div>

                        <div className="hidden sm:block space-y-1">
                          {statusInfo.blockedInfo?.isBufferDay && (
                            <div
                              className={`text-[9px] truncate px-1.5 py-0.5 rounded font-medium ${
                                statusInfo.blockedInfo.isBufferBefore
                                  ? 'bg-[#EFEAF9] text-[#4E458E] border border-[#C3B4EE]'
                                  : 'bg-[#EBF3FC] text-[#2B5C8F] border border-[#9CC8EC]'
                              }`}
                            >
                              {statusInfo.blockedInfo.isBufferBefore ? 'Pre-Event Rigging' : 'Teardown Buffer'}
                            </div>
                          )}

                          {statusInfo.events.slice(0, 2).map((evt) => (
                            <div
                              key={evt.id}
                              className={`text-[9px] truncate px-1.5 py-0.5 rounded-md font-semibold ${
                                evt.status === 'public_showcase'
                                  ? 'bg-[#EFEAF9] text-[#4E458E]'
                                  : 'bg-[#4E458E] text-white'
                              }`}
                            >
                              {evt.title}
                            </div>
                          ))}

                          {statusInfo.events.length > 2 && (
                            <span className="text-[9px] text-[#566085] block font-medium">
                              +{statusInfo.events.length - 2} more
                            </span>
                          )}

                          {statusInfo.statusType === 'available' && !statusInfo.isPast && (
                            <span className="text-[9px] text-[#1E6B52] block font-medium">
                              Open to Book
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW MODE 2: AGENDA LIST */}
          {viewMode === 'agenda' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#5C6CA8]/14">
                <h3 className="text-sm font-semibold text-[#18203B]">
                  Full Month Agenda ({monthNames[month]} {year})
                </h3>
                <span className="text-xs text-[#566085]">Tap any date for dispatch details</span>
              </div>

              <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
                {daysArray.map((day) => {
                  const dateStr = formatDayString(day);
                  const statusInfo = getDayStatusInfo(dateStr, day);
                  const dayName = new Date(year, month, day).toLocaleDateString('en-US', { weekday: 'short' });
                  const isSelected = selectedDay === dateStr;

                  if (statusFilter !== 'all') {
                    if (statusFilter === 'booked' && statusInfo.statusType !== 'booked') return null;
                    if (statusFilter === 'preparing' && statusInfo.statusType !== 'preparing') return null;
                    if (statusFilter === 'teardown' && statusInfo.statusType !== 'teardown') return null;
                    if (statusFilter === 'available' && statusInfo.statusType !== 'available') return null;
                    if (statusFilter === 'showcase' && statusInfo.statusType !== 'showcase') return null;
                  }

                  return (
                    <div
                      key={`agenda-${day}`}
                      onClick={() => setSelectedDay(dateStr)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                        isSelected
                          ? 'border-[#4E458E] bg-[#EFEAF9] ring-1 ring-[#C3B4EE]'
                          : statusInfo.cellBg
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-white border border-[#5C6CA8]/20 flex flex-col items-center justify-center shrink-0">
                          <span className="text-[10px] uppercase font-semibold text-[#4E458E]">{dayName}</span>
                          <span className="text-base font-bold text-[#18203B]">{day}</span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md ${statusInfo.badgeBg}`}>
                              {statusInfo.statusLabel}
                            </span>
                            <span className="text-xs text-[#566085] font-mono">{dateStr}</span>
                          </div>

                          {statusInfo.events.length > 0 ? (
                            <div className="space-y-0.5">
                              {statusInfo.events.map((e) => (
                                <h4 key={e.id} className="text-sm font-semibold text-[#18203B] flex items-center gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5 text-[#4E458E] shrink-0" />
                                  <span>{e.title}</span>
                                </h4>
                              ))}
                            </div>
                          ) : statusInfo.blockedInfo ? (
                            <p className="text-xs text-[#566085]">{statusInfo.blockedInfo.reason}</p>
                          ) : (
                            <p className="text-xs text-[#566085]">
                              Fleet &amp; rigging crews are fully available for reservation.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="w-full sm:w-auto flex items-center justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#5C6CA8]/14">
                        {statusInfo.statusType === 'available' && !statusInfo.isPast ? (
                          <HoldToActionButton
                            variant="reserve"
                            size="xs"
                            label="Hold to Reserve"
                            holdingLabel="Reserving..."
                            icon={<Plus className="w-3.5 h-3.5" />}
                            onTrigger={() => openBookingModal({ date: dateStr })}
                            className="w-full sm:w-auto"
                          />
                        ) : (
                          <span className="text-xs text-[#566085] font-medium">
                            {statusInfo.isPast ? 'Closed' : 'Unavailable'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </ScrollReveal>

        {/* Selected Day Details Panel */}
        {selectedDay && (
          <ScrollReveal className="rounded-3xl p-6 sm:p-8 bg-white/92 border border-[#5C6CA8]/20 shadow-[0_24px_60px_-24px_rgba(56,72,128,0.22)] text-[#18203B] space-y-6" yOffset={30}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#5C6CA8]/14">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-[11px] text-[#4E458E] font-semibold uppercase tracking-[0.14em] block">
                    Selected Schedule Details
                  </span>
                  {selectedDayBlockedInfo && (
                    <span
                      className={`text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-md border ${
                        selectedDayBlockedInfo.isEventDay
                          ? 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B]'
                          : selectedDayBlockedInfo.isBufferBefore
                          ? 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]'
                          : 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]'
                      }`}
                    >
                      {selectedDayBlockedInfo.isEventDay
                        ? 'Confirmed Booked Event'
                        : selectedDayBlockedInfo.isBufferBefore
                        ? 'Mandatory Pre-Event Rigging'
                        : 'Post-Event Strike Buffer'}
                    </span>
                  )}
                </div>
                <h3 className="text-2xl font-bold mt-1.5 text-[#18203B] font-['Syne'] tracking-[-0.03em]">
                  {selectedDay}
                </h3>
              </div>

              {isPastDate(selectedDay) ? (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EBF3FC] border border-[#5C6CA8]/18 text-[#566085] text-xs font-medium">
                  <Clock className="w-4 h-4" />
                  <span>Past Date (Booking Closed)</span>
                </div>
              ) : selectedDayBlockedInfo ? (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FCE4D8] border border-[#F7B89B] text-[#B55432] text-xs font-medium">
                  <Ban className="w-4 h-4" />
                  <span>Date Reserved / Under Rigging Buffer</span>
                </div>
              ) : (
                <HoldToActionButton
                  variant="reserve"
                  size="sm"
                  label={`Hold to Book ${selectedDay}`}
                  holdingLabel="Opening..."
                  icon={<Plus className="w-4 h-4" />}
                  onTrigger={() => openBookingModal({ date: selectedDay })}
                />
              )}
            </div>

            {selectedDayEvents.length > 0 ? (
              <div className="max-w-4xl grid grid-cols-2 gap-3 sm:gap-4">
                {selectedDayEvents.map((e) => (
                  <ParallaxTiltCard key={e.id} className="relative p-3 sm:p-4 rounded-2xl bg-[#EBF3FC]/55 border border-[#5C6CA8]/18 space-y-2 flex flex-col justify-between">
                    {isAdminLoggedIn && (
                      <div
                        className="flex items-center justify-end gap-1 -mt-1 -mr-1"
                        onClick={(evt) => evt.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(evt) => {
                            evt.stopPropagation();
                            openCardEditor('event', e);
                          }}
                          className="btn-effect-glass-3d px-2 py-0.5 text-[10px] flex items-center gap-1 cursor-pointer"
                          title="Edit Event (Admin)"
                        >
                          <Pencil className="w-2.5 h-2.5" />
                          <span>Edit</span>
                        </button>
                        <HoldToDeleteButton
                          compact
                          idleLabel="Hold Del"
                          holdingLabel="..."
                          title="Press and hold to permanently delete calendar event (Admin)"
                          onConfirmDelete={() => {
                            deleteCalendarEvent(e.id);
                            showToast('Event Deleted', `"${e.title}" permanently removed from schedule.`, 'success');
                          }}
                        />
                      </div>
                    )}
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold text-[#4E458E] uppercase truncate">
                        {e.eventType} · <span className="font-mono text-[#566085] font-normal">{e.startDate}</span>
                      </p>
                      <h4 className="text-xs sm:text-sm font-bold text-[#18203B] font-['Syne'] tracking-[-0.01em] line-clamp-2 leading-snug">{e.title}</h4>
                      <p className="text-[11px] text-[#566085] line-clamp-1">{e.publicDescription || e.title}</p>
                    </div>

                    <div className="pt-2 border-t border-[#5C6CA8]/14 flex items-center justify-between gap-2 text-[11px] text-[#566085]">
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-[#2B5C8F] shrink-0" />
                        <span className="truncate">{e.location}</span>
                      </span>
                      {e.clientName && (
                        <span className="hidden sm:flex items-center gap-1 shrink-0 truncate max-w-[110px]">
                          <Users className="w-3 h-3 text-[#4E458E]" />
                          <span className="truncate">{e.clientName}</span>
                        </span>
                      )}
                    </div>
                  </ParallaxTiltCard>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 space-y-3 bg-[#EBF3FC]/55 rounded-2xl border border-[#5C6CA8]/16">
                <CheckCircle2 className="w-8 h-8 text-[#1E6B52] mx-auto" />
                <h4 className="text-base font-bold text-[#18203B] font-['Syne']">Date is Open &amp; Available</h4>
                <p className="text-xs text-[#566085] max-w-md mx-auto">
                  No major marquee rig or festival is scheduled for {selectedDay}. Our fleet and crews are ready for dispatch.
                </p>
                <HoldToActionButton
                  variant="reserve"
                  size="sm"
                  label={`Hold to Reserve ${selectedDay}`}
                  holdingLabel="Opening..."
                  onTrigger={() => openBookingModal({ date: selectedDay })}
                  className="mt-2"
                />
              </div>
            )}
          </ScrollReveal>
        )}

        {/* Live Inventory Stock Section */}
        <ScrollReveal
          id="live-inventory-section"
          className="rounded-3xl p-6 sm:p-10 bg-white/92 border border-[#5C6CA8]/20 shadow-[0_24px_60px_-24px_rgba(56,72,128,0.22)] text-[#18203B] space-y-8 relative overflow-hidden"
          yOffset={35}
        >
          <div className="absolute top-0 right-0 w-full lg:w-1/2 h-64 pointer-events-none overflow-hidden rounded-tr-3xl">
            <img
              src={sblHallStageStockImg}
              alt="SBL Events Stock & Setup"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#F9FBFF]/88 to-[#F9FBFF]" />
          </div>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#5C6CA8]/14">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-[#4E458E] text-[11px] font-semibold uppercase tracking-[0.16em]">
                <Boxes className="w-4 h-4" />
                <span>Real-Time Warehouse Stock &amp; Fleet</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] font-['Syne'] text-[#18203B]">
                Inventory in Stock at the Moment
              </h2>
              <p className="text-xs sm:text-sm text-[#566085] max-w-2xl leading-relaxed">
                Live equipment quantities ready for immediate deployment from our Lwengo &amp; Masaka logistics warehouses.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <HoldToActionButton
                variant="reserve"
                size="md"
                label="Hold to Book Equipment"
                holdingLabel="Opening..."
                trailingIcon={<ArrowRight className="w-4 h-4" />}
                onTrigger={() => openBookingModal()}
              />
              <HoldToActionButton
                variant="whatsapp"
                size="md"
                label="Hold for WhatsApp"
                holdingLabel="Opening WhatsApp..."
                href={COMPANY_CONTACT_INFO.whatsappUrl}
                external
              />
            </div>
          </div>

          {/* Fleet Metrics (2x2 balanced card layout) */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#EBF3FC]/70 border border-[#9CC8EC]/50 space-y-1">
              <span className="text-[11px] font-semibold text-[#2B5C8F] uppercase tracking-[0.12em] block">
                Total Fleet Units
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-[#18203B] font-['Syne']">
                  {totalUnitsFleet.toLocaleString()}
                </span>
                <span className="text-xs text-[#566085]">items</span>
              </div>
              <p className="text-[11px] text-[#566085] flex items-center gap-1 pt-1">
                <Check className="w-3 h-3 text-[#2B5C8F]" />
                <span>Certified heavy-duty gear</span>
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#EFEAF9]/75 border border-[#C3B4EE]/55 space-y-1">
              <span className="text-[11px] font-semibold text-[#4E458E] uppercase tracking-[0.12em] block">
                In Stock &amp; Ready
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-[#4E458E] font-['Syne']">
                  {availableUnitsFleet.toLocaleString()}
                </span>
                <span className="text-xs text-[#566085]">available now</span>
              </div>
              <p className="text-[11px] text-[#566085] flex items-center gap-1 pt-1">
                <Truck className="w-3 h-3 text-[#4E458E]" />
                <span>Immediate loading ready</span>
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#FCE4D8]/65 border border-[#F7B89B]/55 space-y-1">
              <span className="text-[11px] font-semibold text-[#B55432] uppercase tracking-[0.12em] block">
                Active Deployments
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-[#18203B] font-['Syne']">
                  {deployedUnitsFleet.toLocaleString()}
                </span>
                <span className="text-xs text-[#566085]">dispatched</span>
              </div>
              <p className="text-[11px] text-[#566085] flex items-center gap-1 pt-1">
                <Clock className="w-3 h-3 text-[#B55432]" />
                <span>Returning per schedule</span>
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#EBF3FC] to-[#EFEAF9] border border-[#5C6CA8]/25 space-y-1">
              <span className="text-[11px] font-semibold text-[#4E458E] uppercase tracking-[0.12em] block">
                Fleet Availability
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-[#18203B] font-['Syne']">
                  {totalUnitsFleet > 0 ? Math.round((availableUnitsFleet / totalUnitsFleet) * 100) : 100}%
                </span>
                <span className="text-xs text-[#2B5C8F] font-semibold">operational</span>
              </div>
              <p className="text-[11px] text-[#566085] flex items-center gap-1 pt-1">
                <ShieldCheck className="w-3 h-3 text-[#2B5C8F]" />
                <span>Inspected after every event</span>
              </p>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
              {categoriesList.map((cat) => {
                const isSelected = invCategory === cat;
                const label = cat === 'all' ? 'All Inventory' : cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setInvCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border cursor-pointer ${
                      isSelected
                        ? 'btn-effect-shimmer font-semibold'
                        : 'bg-[#EBF3FC]/70 hover:bg-[#EFEAF9] text-[#566085] border-[#5C6CA8]/18'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-[#4E458E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search tents, LED, sound..."
                value={invSearch}
                onChange={(e) => setInvSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 text-[#18203B] placeholder:text-[#566085]/70 text-xs focus:outline-none focus:border-[#4E458E] transition-colors"
              />
            </div>
          </div>

          {/* Inventory Cards (Compact 2-per-row Amazon/Jumia style) */}
          {filteredInventory.length > 0 ? (
            <StaggerContainer className="max-w-4xl mx-auto grid grid-cols-2 gap-3 sm:gap-4" staggerDelay={0.05}>
              {filteredInventory.map((item) => {
                const availPct = item.totalQuantity > 0 ? Math.round((item.availableQuantity / item.totalQuantity) * 100) : 0;
                const isLowStock = item.availableQuantity <= 1;
                const isOutOfStock = item.availableQuantity === 0;

                return (
                  <StaggerItem key={item.id}>
                    <ParallaxTiltCard className="relative rounded-2xl bg-[#F9FBFF] border border-[#5C6CA8]/18 overflow-hidden flex flex-col justify-between hover:border-[#4E458E]/45 transition-all duration-300 group h-full shadow-sm">
                      {isAdminLoggedIn && (
                        <div
                          className="absolute top-2 right-2 z-20"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <HoldToDeleteButton
                            compact
                            idleLabel="Hold Del"
                            holdingLabel="..."
                            title="Press and hold to permanently delete equipment item (Admin)"
                            onConfirmDelete={() => {
                              deleteInventoryItem(item.id);
                              showToast('Inventory Deleted', `"${item.name}" permanently removed site-wide.`, 'success');
                            }}
                          />
                        </div>
                      )}
                      <div>
                        {item.image && (
                          <div className="w-full h-24 sm:h-32 overflow-hidden relative bg-[#EBF3FC]">
                            <img
                              src={item.image}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/55 via-transparent to-transparent" />
                            <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[9px] font-medium text-white">
                              <span className="truncate">{item.unit}</span>
                              {item.b2bEligible && <span className="text-[#FCE4D8] font-semibold shrink-0">Dry-Hire</span>}
                            </div>
                          </div>
                        )}

                        <div className="p-3 sm:p-3.5 space-y-1">
                          <div className="flex items-center justify-between gap-1 text-[10px]">
                            <span className="font-semibold uppercase tracking-wider text-[#4E458E] truncate">
                              {item.category}
                            </span>
                            <span
                              className={`font-semibold shrink-0 ${
                                isOutOfStock
                                  ? 'text-[#B83B28]'
                                  : isLowStock
                                  ? 'text-[#B55432]'
                                  : 'text-[#1E6B52]'
                              }`}
                            >
                              {isOutOfStock ? 'Booked' : isLowStock ? 'Low' : 'Ready'}
                            </span>
                          </div>

                          <h3 className="text-xs sm:text-sm font-bold text-[#18203B] group-hover:text-[#4E458E] transition-colors leading-snug line-clamp-2 font-['Syne'] tracking-[-0.01em]">
                            {item.name}
                          </h3>
                          <p className="text-[11px] text-[#566085] leading-snug line-clamp-1">{item.specs}</p>
                        </div>
                      </div>

                      <div className="px-3 pb-3 sm:px-3.5 sm:pb-3.5 space-y-2 pt-2 border-t border-[#5C6CA8]/14">
                        <div className="flex items-center justify-between text-[11px] tabular-nums">
                          <span className="text-[#566085]">
                            Stock: <strong className="text-[#18203B] font-mono">{item.availableQuantity}</strong>
                          </span>
                          <span className="text-[#566085] text-[10px] font-mono">/{item.totalQuantity}</span>
                        </div>

                        <div className="w-full h-1 rounded-full bg-[#EBF3FC] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              availPct > 50 ? 'bg-[#4E458E]' : availPct > 20 ? 'bg-[#C45E37]' : 'bg-[#B83B28]'
                            }`}
                            style={{ width: `${Math.max(6, availPct)}%` }}
                          />
                        </div>

                        <HoldToActionButton
                          variant="reserve"
                          compact
                          fullWidth
                          label="Hold to Reserve"
                          holdingLabel="Reserving..."
                          trailingIcon={<ArrowRight className="w-3 h-3" />}
                          onTrigger={() => openBookingModal({ serviceId: item.id })}
                        />
                      </div>
                    </ParallaxTiltCard>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          ) : (
            <div className="max-w-4xl mx-auto p-10 rounded-3xl border border-[#5C6CA8]/18 bg-[#F9FBFF] text-center space-y-3">
              <p className="font-syne text-base font-bold text-[#18203B]">
                {inventory.length === 0 ? 'Warehouse Fleet Inventory Updating' : 'No Matching Equipment Found'}
              </p>
              <p className="text-xs text-[#566085] max-w-md mx-auto">
                {inventory.length === 0
                  ? 'Live warehouse inventory items published by SBL Events will appear here. Contact us for current tent, stage, and sound availability.'
                  : 'Clear your search filter or reserve a custom event package directly.'}
              </p>
              <HoldToActionButton
                variant="reserve"
                size="sm"
                label="Hold for Custom Booking"
                holdingLabel="Opening..."
                icon={<CalendarIcon className="w-3.5 h-3.5" />}
                onTrigger={() => openBookingModal()}
              />
            </div>
          )}

          <div className="p-4 rounded-2xl bg-[#EBF3FC]/70 border border-[#5C6CA8]/18 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#566085]">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#2B5C8F] shrink-0" />
              <span>
                All inventory is dispatched with certified logistics trucks, rigging accessories, and backup power switchboards.
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[#4E458E] bg-[#EFEAF9] border border-[#C3B4EE]/55 px-3 py-1 rounded-lg whitespace-nowrap">
              Lwengo &amp; Masaka Hubs
            </span>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
