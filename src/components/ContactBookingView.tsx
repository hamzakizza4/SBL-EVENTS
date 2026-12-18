import React, { useState, useMemo, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';
import {
  COMPANY_CONTACT_INFO,
  sblBusinessCardImg,
  bookingBannerBgImg,
  weddingVipGlassLoungeImg,
} from '../data/mockData';
import { EventType } from '../types';
import { CelebrationSuccessModal } from './CelebrationSuccessModal';
import { GeometricHeroBanner } from './GeometricHeroBanner';
import { ScrollReveal } from './ScrollReveal';
import { ParallaxTiltCard } from './DepthParallaxLayers';
import { HoldToActionButton } from './HoldToActionButton';
import { Summary3DPreview } from './Summary3DPreview';
import { InstantQuoteBuilder } from './InstantQuoteBuilder';
import { BookingLookupPanel } from './BookingLookupPanel';
import { calculateInteractiveQuote } from '../utils/quoteCalculator';
import { formatUGX } from '../utils/currencyUtils';
import { BookingAddon } from '../types';
import {
  validateBookingDate,
  getTodayDateString,
  DateValidationResult,
} from '../utils/bookingDateUtils';
import {
  sanitizeInput,
  sanitizeEmail,
  sanitizePhone,
  checkContactRateLimit,
  recordContactSubmission,
  isDuplicatePayload,
  isHoneypotTriggered,
  checkBookingRateLimit,
} from '../utils/security';
import { openWebsiteTour } from './WebsiteTourGuide';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Calendar,
  ShieldCheck,
  Send,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Check,
  Sparkles,
  AlertTriangle,
  CalendarX,
  ArrowRight,
  Calculator,
  Search,
  Compass,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ContactBookingViewProps {
  defaultTab?: 'booking' | 'quote' | 'lookup' | 'inquiry';
}

export const ContactBookingView: React.FC<ContactBookingViewProps> = ({
  defaultTab = 'booking',
}) => {
  const {
    services,
    addBooking,
    showToast,
    setCurrentPage,
    bookings,
    calendarEvents,
    eventCategories,
    bufferDaysBefore,
    bufferDaysAfter,
    bookingPrefill,
    triggerMockEmailConfirmation,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'booking' | 'quote' | 'lookup' | 'inquiry'>(defaultTab);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [prefilledAddons, setPrefilledAddons] = useState<BookingAddon[]>([]);
  const [prefilledEstimate, setPrefilledEstimate] = useState<number | undefined>(undefined);

  const [clientName, setClientName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [eventType, setEventType] = useState<EventType>('wedding');
  const [eventDate, setEventDate] = useState<string>(() => getTodayDateString());
  const [durationDays, setDurationDays] = useState(1);
  const [location, setLocation] = useState('');
  const [venueType, setVenueType] = useState<
    'outdoor_grass' | 'outdoor_concrete' | 'indoor_hall' | 'beach' | 'private_compound'
  >('outdoor_grass');
  const [guestCount, setGuestCount] = useState(400);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [powerRequirement, setPowerRequirement] = useState<
    'generator_needed' | 'venue_power_available' | 'unsure'
  >('generator_needed');
  const [customRequests, setCustomRequests] = useState('');

  const [isSuccess, setIsSuccess] = useState<string | null>(null);
  const [celebrationData, setCelebrationData] = useState<{
    referenceNumber: string;
    clientName: string;
    phone: string;
    eventType: string;
    eventDate: string;
    location: string;
    durationDays?: number;
    guestCount?: number;
    selectedServices?: string[];
  } | null>(null);
  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false);

  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquirySubject, setInquirySubject] = useState('General Equipment Rental');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryHoneypot, setInquiryHoneypot] = useState('');
  const [bookingHoneypot, setBookingHoneypot] = useState('');

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (!bookingPrefill) return;
    setActiveTab('booking');
    setIsSuccess(null);
    if (bookingPrefill.serviceId) {
      setSelectedServices([bookingPrefill.serviceId]);
    } else if (bookingPrefill.selectedServices && bookingPrefill.selectedServices.length > 0) {
      setSelectedServices(bookingPrefill.selectedServices);
    }
    if (bookingPrefill.date) setEventDate(bookingPrefill.date);
    if (bookingPrefill.eventType) setEventType(bookingPrefill.eventType);
    if (typeof bookingPrefill.guestCount === 'number') setGuestCount(bookingPrefill.guestCount);
    if (typeof bookingPrefill.durationDays === 'number') setDurationDays(bookingPrefill.durationDays);
    if (bookingPrefill.location) setLocation(bookingPrefill.location);
    if (bookingPrefill.customRequests) setCustomRequests(bookingPrefill.customRequests);
    if (bookingPrefill.addons) setPrefilledAddons(bookingPrefill.addons);
    if (typeof bookingPrefill.estimatedTotal === 'number') {
      setPrefilledEstimate(bookingPrefill.estimatedTotal);
    }
  }, [bookingPrefill]);

  const liveQuote = useMemo(() => {
    const locLower = location.toLowerCase();
    const dispatchZone = locLower.includes('kampala') || locLower.includes('entebbe')
      ? 'kampala_entebbe'
      : locLower.includes('regional') || locLower.includes('mbarara') || locLower.includes('jinja')
      ? 'regional_uganda'
      : 'masaka_lwengo';

    return calculateInteractiveQuote({
      eventType,
      guestCount,
      durationDays,
      dispatchZone,
      powerMode: powerRequirement,
      selectedServiceIds: selectedServices,
      servicesCatalog: services,
    });
  }, [eventType, guestCount, durationDays, location, powerRequirement, selectedServices, services]);

  const activeEstimateTotal =
    selectedServices.length > 0 && liveQuote.estimatedTotalUGX > 0
      ? liveQuote.estimatedTotalUGX
      : prefilledEstimate;

  const todayDate = useMemo(() => getTodayDateString(), []);

  const dateValidation: DateValidationResult | null = useMemo(() => {
    if (!eventDate) return null;
    return validateBookingDate(
      eventDate,
      durationDays,
      bookings,
      calendarEvents,
      bufferDaysBefore,
      bufferDaysAfter
    );
  }, [eventDate, durationDays, bookings, calendarEvents, bufferDaysBefore, bufferDaysAfter]);

  const toggleService = (sId: string) => {
    setSelectedServices((prev) =>
      prev.includes(sId) ? prev.filter((id) => id !== sId) : [...prev, sId]
    );
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isHoneypotTriggered(bookingHoneypot)) return;

    const rateCheck = checkBookingRateLimit(false);
    if (!rateCheck.allowed) {
      showToast('Rate Limit Active', rateCheck.message || `Please wait ${rateCheck.remainingSeconds}s before booking.`, 'warning');
      return;
    }

    if (!clientName || !phone || !eventDate || (services.length > 0 && selectedServices.length === 0)) {
      showToast('Missing Fields', 'Please complete required contact details, event date, and services.', 'warning');
      return;
    }

    if (dateValidation && !dateValidation.isValid) {
      if (dateValidation.status === 'past') {
        showToast('Invalid Date', 'Past dates cannot be selected. Please pick an upcoming date.', 'error');
        return;
      }
      if (dateValidation.status === 'unavailable' || dateValidation.status === 'buffer') {
        showToast('Date Unavailable', dateValidation.message, 'error');
        return;
      }
    }

    const sanitizedName = sanitizeInput(clientName);
    const sanitizedPhone = sanitizePhone(phone);
    const sanitizedEmail = sanitizeEmail(email);
    const sanitizedCompany = sanitizeInput(companyName);
    const sanitizedLocation = sanitizeInput(location);
    const sanitizedRequests = sanitizeInput(customRequests);

    const newBooking = addBooking({
      clientName: sanitizedName,
      email: sanitizedEmail || `${sanitizedName.toLowerCase().replace(/[^a-z0-9]/g, '')}@client.com`,
      phone: sanitizedPhone,
      companyName: sanitizedCompany,
      eventType,
      eventDate,
      durationDays,
      location: sanitizedLocation || 'Lwengo / Masaka / Kampala / Uganda',
      venueType,
      guestCount,
      selectedServices,
      addons: prefilledAddons.length > 0 ? prefilledAddons : liveQuote.addons,
      estimatedTotal: activeEstimateTotal,
      customRequests: sanitizedRequests,
      powerRequirement,
    });

    if (newBooking) {
      setIsSuccess(newBooking.referenceNumber);
      setCelebrationData({
        referenceNumber: newBooking.referenceNumber,
        clientName: newBooking.clientName,
        phone: newBooking.phone,
        eventType: newBooking.eventType,
        eventDate: newBooking.eventDate,
        location: newBooking.location,
        durationDays: newBooking.durationDays,
        guestCount: newBooking.guestCount,
        selectedServices: newBooking.selectedServices,
      });
      setIsCelebrationOpen(true);

      if (sanitizedEmail) {
        triggerMockEmailConfirmation(
          {
            referenceNumber: newBooking.referenceNumber,
            clientName: newBooking.clientName,
            eventType: newBooking.eventType,
            eventDate: newBooking.eventDate,
            location: newBooking.location,
            selectedServices: newBooking.selectedServices,
            phone: newBooking.phone,
          },
          sanitizedEmail
        );
      }

      try {
        confetti({
          particleCount: 95,
          spread: 72,
          origin: { y: 0.62 },
          colors: ['#9CC8EC', '#C3B4EE', '#F7B89B', '#4E458E', '#FFFFFF'],
          zIndex: 9999,
        });
      } catch {
        // ignore confetti failures
      }
    }
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isHoneypotTriggered(inquiryHoneypot)) {
      setInquirySent(true);
      return;
    }

    const rateCheck = checkContactRateLimit(false);
    if (!rateCheck.allowed) {
      showToast('Rate Limit Active', rateCheck.message || `Please wait ${rateCheck.remainingSeconds}s before submitting.`, 'warning');
      return;
    }

    if (!inquiryName || !inquiryPhone || !inquiryMessage) {
      showToast('Missing Fields', 'Please provide your name, phone number, and message.', 'warning');
      return;
    }

    const sanitizedInqName = sanitizeInput(inquiryName);
    const sanitizedInqPhone = sanitizePhone(inquiryPhone);
    const sanitizedInqMsg = sanitizeInput(inquiryMessage);

    const sig = `${sanitizedInqName}_${sanitizedInqPhone}_${sanitizedInqMsg}`;
    if (isDuplicatePayload('inquiry', sig, 30)) {
      showToast('Inquiry Received', 'Your inquiry was already submitted a moment ago. Our dispatch team is reviewing it!', 'info');
      return;
    }

    recordContactSubmission();

    const inquiryRef = `INQ-${Math.floor(1000 + Math.random() * 9000)}`;
    setCelebrationData({
      referenceNumber: inquiryRef,
      clientName: sanitizedInqName,
      phone: sanitizedInqPhone,
      eventType: inquirySubject,
      eventDate: 'Flexible / In Discussion',
      location: 'Uganda Area',
      guestCount: 200,
      selectedServices: ['Equipment Consultation', 'Custom Setup'],
    });
    setIsCelebrationOpen(true);
    setInquirySent(true);

    setInquiryName('');
    setInquiryPhone('');
    setInquiryEmail('');
    setInquiryMessage('');
  };

  const faqs = [
    {
      q: 'How far in advance should we reserve tents, sound, and lighting?',
      a: 'We recommend booking 2 to 4 weeks ahead. Short-notice requests are accommodated based on fleet availability.',
    },
    {
      q: 'Do you offer B2B equipment lending to event planners?',
      a: 'Yes. We supply tents, heavy box trusses, line-array audio, and mobile restrooms at partner wholesale rates.',
    },
    {
      q: 'How do you secure structures in outdoor weather?',
      a: 'All structures use heavy concrete ballasts on hard ground and industrial anchoring on turf.',
    },
    {
      q: 'Do you provide standby silent generators?',
      a: 'Yes, 50kVA and 100kVA Cummins super-silent diesel generators with automatic transfer switches.',
    },
    {
      q: 'What is included in the VIP Mobile Restroom service?',
      a: 'Porcelain flush units, running water, vanity mirrors, ambient lighting, and dedicated hygiene attendants.',
    },
  ];

  return (
    <div id="contact-booking-view" className="w-full overflow-x-clip pb-28 space-y-16 sm:space-y-20 text-[#18203B]">
      <GeometricHeroBanner
        badgeText="Instant Reservation & Real-Time Schedule Check"
        badgeIcon={<Sparkles className="w-4 h-4 text-[#4E458E]" />}
        accentHeading="FAST DISPATCH & RIGGING"
        primaryHeading="BOOK EQUIPMENT & RIGGING"
        description="Lock in verified mega marquees, intelligent lighting trusses, crystal line-array audio, mobile VIP luxury restrooms, and heavy-duty generators with live schedule verification."
        mainImage={bookingBannerBgImg}
        secondaryImage={weddingVipGlassLoungeImg}
        tertiaryImage={sblBusinessCardImg}
        bgPatternImage={bookingBannerBgImg}
        primaryCta={{
          label: 'WhatsApp Quick Quote',
          href: COMPANY_CONTACT_INFO.whatsappUrl,
          isExternal: true,
          variant: 'whatsapp',
          icon: <MessageCircle className="w-4 h-4" />,
        }}
        secondaryCta={{
          label: 'Call Hotline',
          href: `tel:${COMPANY_CONTACT_INFO.primaryPhone}`,
          icon: <Phone className="w-4 h-4" />,
        }}
        customSlot={
          <div className="pt-1 w-full flex flex-wrap items-center gap-2.5 pb-1">
            <div className="overflow-x-auto max-w-full">
              <div className="p-1.5 rounded-2xl inline-flex flex-wrap sm:flex-nowrap gap-1 border bg-white/95 backdrop-blur-md border-[#5C6CA8]/20 shadow-lg">
                {[
                  { id: 'booking', label: 'Reserve Date', icon: <Calendar className="w-3.5 h-3.5" /> },
                  { id: 'quote', label: 'Quote Builder', icon: <Calculator className="w-3.5 h-3.5" /> },
                  { id: 'lookup', label: 'Track Booking', icon: <Search className="w-3.5 h-3.5" /> },
                  { id: 'inquiry', label: 'Ask Question', icon: <Mail className="w-3.5 h-3.5" /> },
                ].map((tab) => {
                  const isTabActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      className={`relative min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                        isTabActive
                          ? 'text-white'
                          : 'text-[#566085] hover:text-[#18203B]'
                      }`}
                    >
                      {isTabActive && (
                        <motion.div
                          layoutId="activeTabPill"
                          className="absolute inset-0 bg-gradient-to-r from-[#273668] to-[#4E458E] rounded-xl shadow-md"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        {tab.icon}
                        <span>{tab.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openWebsiteTour(6)}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-white/95 border border-[#5C6CA8]/22 text-xs font-semibold text-[#4E458E] hover:bg-[#EFEAF9] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>How Booking Works</span>
            </button>
          </div>
        }
        stats={[
          { value: '0% Conflict', label: 'Automated Buffer Guard' },
          { value: '50+ Crew', label: 'On-Site Dispatch' },
          { value: '15 min', label: 'Response Time' },
        ]}
      />

      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        {/* Success Notification */}
        <AnimatePresence>
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl mx-auto p-6 rounded-3xl bg-white/95 border border-[#4E458E]/35 text-[#18203B] space-y-4 shadow-xl"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#273668] to-[#4E458E] text-white flex items-center justify-center font-bold text-base shrink-0">
                  ✓
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold font-['Syne'] tracking-[-0.02em]">
                    Booking Request Dispatched
                  </h3>
                  <p className="text-xs text-[#566085] mt-0.5">
                    Ref Code:{' '}
                    <span className="font-mono font-bold text-[#4E458E] bg-[#EFEAF9] border border-[#C3B4EE]/60 px-2 py-0.5 rounded-md ml-1">
                      {isSuccess}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <HoldToActionButton
                  variant="whatsapp"
                  size="sm"
                  label="Hold for WhatsApp"
                  holdingLabel="Opening"
                  href={COMPANY_CONTACT_INFO.whatsappUrl}
                  external
                />
                <button
                  onClick={() => setIsSuccess(null)}
                  className="btn-effect-magnetic-outline px-4 py-2 text-xs font-medium cursor-pointer"
                >
                  Book Another Date
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TAB 1: RESERVATION FORM */}
        {activeTab === 'booking' && !isSuccess && (
          <form id="booking-reservation-form" onSubmit={handleBookingSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <input
              type="text"
              name="booking_security_check"
              value={bookingHoneypot}
              onChange={(e) => setBookingHoneypot(e.target.value)}
              className="hidden opacity-0 pointer-events-none absolute -left-[9999px]"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <div className="lg:col-span-7 space-y-6 min-w-0">
              {/* Step 1: Contact Details */}
              <div className="bg-white/92 border border-[#5C6CA8]/18 rounded-3xl p-5 sm:p-7 space-y-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-[#5C6CA8]/14 pb-3">
                  <h3 className="text-xs font-semibold text-[#18203B] uppercase tracking-[0.14em] flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#273668] to-[#4E458E] text-white text-[11px] flex items-center justify-center font-bold">
                      1
                    </span>
                    <span>Client &amp; Contact Info</span>
                  </h3>
                  <span className="text-[11px] text-[#B55432] font-semibold">Required *</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[#18203B] font-semibold">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Nalubega"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3.5 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[#18203B] font-semibold">Phone / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      placeholder="0752420911"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3.5 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[#18203B] font-semibold">Email Address (Optional)</label>
                    <input
                      type="email"
                      placeholder="sarah@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3.5 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[#18203B] font-semibold">Organization / Family</label>
                    <input
                      type="text"
                      placeholder="e.g. Kato Family / MTN"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3.5 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E] transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Schedule & Live Date Availability Validation */}
              <div id="booking-date-section" className="bg-white/92 border border-[#5C6CA8]/18 rounded-3xl p-5 sm:p-7 space-y-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-[#5C6CA8]/14 pb-3">
                  <h3 className="text-xs font-semibold text-[#18203B] uppercase tracking-[0.14em] flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#273668] to-[#4E458E] text-white text-[11px] flex items-center justify-center font-bold">
                      2
                    </span>
                    <span>Date &amp; Location</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCurrentPage('calendar')}
                    className="btn-effect-magnetic-outline px-3 py-1 text-xs flex items-center gap-1.5 font-medium cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#4E458E]" />
                    <span>View Calendar</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[#18203B] font-semibold">Event Type *</label>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as EventType)}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3 text-[#18203B] focus:outline-none focus:border-[#4E458E] cursor-pointer"
                    >
                      {eventCategories && eventCategories.length > 0 ? (
                        eventCategories
                          .filter((c) => c.active)
                          .sort((a, b) => a.order - b.order)
                          .map((cat) => (
                            <option key={cat.id} value={cat.slug}>
                              {cat.name}
                            </option>
                          ))
                      ) : (
                        <>
                          <option value="wedding">Wedding / Kwanjula</option>
                          <option value="corporate">Corporate Gala</option>
                          <option value="concert">Concert / Stage</option>
                          <option value="b2b-lending">B2B Hire</option>
                          <option value="private">Private Event</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[#18203B] font-semibold">Event Date *</label>
                      <button
                        type="button"
                        onClick={() => setEventDate(todayDate)}
                        className="text-[10px] font-semibold text-[#4E458E] hover:underline cursor-pointer"
                      >
                        Today: {todayDate}
                      </button>
                    </div>
                    <input
                      type="date"
                      required
                      min={todayDate}
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className={`w-full h-11 bg-[#EBF3FC]/70 border rounded-xl px-3 text-[#18203B] focus:outline-none transition-all ${
                        dateValidation
                          ? dateValidation.isValid
                            ? 'border-emerald-500'
                            : 'border-[#B83B28]'
                          : 'border-[#5C6CA8]/20 focus:border-[#4E458E]'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[#18203B] font-semibold">Duration (Days)</label>
                    <input
                      type="number"
                      min="1"
                      max="14"
                      value={durationDays}
                      onChange={(e) => setDurationDays(Math.max(1, Number(e.target.value)))}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3 text-[#18203B] focus:outline-none focus:border-[#4E458E]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[#18203B] font-semibold">Venue Surface</label>
                    <select
                      value={venueType}
                      onChange={(e) => setVenueType(e.target.value as typeof venueType)}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3 text-[#18203B] focus:outline-none focus:border-[#4E458E] cursor-pointer"
                    >
                      <option value="outdoor_grass">Outdoor Lawn / Grass</option>
                      <option value="outdoor_concrete">Paved / Concrete</option>
                      <option value="indoor_hall">Indoor Hall / Auditorium</option>
                      <option value="private_compound">Private Compound</option>
                      <option value="beach">Beach / Lakefront</option>
                    </select>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {dateValidation && (
                    <motion.div
                      key={dateValidation.status + eventDate + durationDays}
                      initial={{ opacity: 0, height: 0, y: -6 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      {dateValidation.status === 'valid' && (
                        <div className="p-3.5 rounded-xl bg-[#E3F5EE] border border-[#96D7BE] text-[#1E6B52] text-xs flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span className="font-medium truncate">{dateValidation.message}</span>
                          </div>
                          <span className="text-[10px] uppercase font-semibold tracking-wider px-2.5 py-0.5 rounded-md bg-white/80 text-[#1E6B52] shrink-0">
                            Available
                          </span>
                        </div>
                      )}

                      {dateValidation.status === 'past' && (
                        <div className="p-3.5 rounded-xl bg-[#FDF0EB] border border-[#E89B82] text-[#B83B28] text-xs flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <p className="font-semibold">Past Date Selected</p>
                            <p className="text-[11px] opacity-85 leading-snug">{dateValidation.message}</p>
                          </div>
                        </div>
                      )}

                      {(dateValidation.status === 'unavailable' || dateValidation.status === 'buffer') && (
                        <div className="p-3.5 rounded-xl bg-[#FDF0EB] border border-[#E89B82] text-[#B83B28] text-xs space-y-2">
                          <div className="flex items-start gap-2">
                            <CalendarX className="w-4 h-4 shrink-0 mt-0.5" />
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="font-semibold">
                                {dateValidation.status === 'buffer'
                                  ? 'Mandatory Staging Buffer Day'
                                  : 'Date Unavailable'}
                              </p>
                              <p className="text-[11px] opacity-85 leading-snug">{dateValidation.message}</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-[#E89B82]/40 text-[11px]">
                            <span className="text-[#566085]">Choose an open calendar slot</span>
                            <button
                              type="button"
                              onClick={() => setCurrentPage('calendar')}
                              className="font-semibold text-[#4E458E] underline hover:text-[#18203B] flex items-center gap-1 cursor-pointer"
                            >
                              <span>Open Schedule</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1.5 text-xs">
                  <label className="text-[#18203B] font-semibold">Location / Town / Venue *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Masaka, Lwengo, or Kampala"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3.5 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E]"
                  />
                </div>

                <div className="space-y-2 text-xs pt-2">
                  <div className="flex items-center justify-between text-[#18203B] font-medium">
                    <span>Guest Capacity:</span>
                    <span className="font-mono bg-[#EFEAF9] px-3 py-1 rounded-lg text-[#4E458E] font-semibold border border-[#C3B4EE]/55">
                      {guestCount} Guests
                    </span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="3000"
                    step="50"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full accent-[#4E458E] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#566085] px-1">
                    <span>50</span>
                    <span>500</span>
                    <span>1,500</span>
                    <span>3,000+</span>
                  </div>
                </div>
              </div>

              {/* Step 3: Equipment & Services Grid */}
              <div className="bg-white/92 border border-[#5C6CA8]/18 rounded-3xl p-5 sm:p-7 space-y-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-[#5C6CA8]/14 pb-3">
                  <h3 className="text-xs font-semibold text-[#18203B] uppercase tracking-[0.14em] flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#273668] to-[#4E458E] text-white text-[11px] flex items-center justify-center font-bold">
                      3
                    </span>
                    <span>Select Required Equipment</span>
                  </h3>
                  <span className="text-xs font-semibold text-[#4E458E]">{selectedServices.length} Selected</span>
                </div>

                {services.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                    {services.map((s) => {
                      const isSelected = selectedServices.includes(s.id);
                      return (
                        <motion.button
                          key={s.id}
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => toggleService(s.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                            isSelected
                              ? 'bg-gradient-to-r from-[#EBF3FC] to-[#EFEAF9] text-[#18203B] border-[#4E458E] font-semibold shadow-sm'
                              : 'bg-white text-[#18203B] border-[#5C6CA8]/18 hover:border-[#4E458E]/45'
                          }`}
                        >
                          <div className="truncate min-w-0">
                            <p className="truncate text-xs font-semibold">{s.title}</p>
                            <p className="text-[10px] truncate text-[#566085]">
                              {s.tagline}
                            </p>
                          </div>

                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                              isSelected
                                ? 'bg-[#4E458E] text-white border-transparent'
                                : 'border-[#5C6CA8]/30 bg-[#EBF3FC]/50'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl border border-dashed border-[#5C6CA8]/25 bg-[#EBF3FC]/50 text-xs text-[#566085] leading-relaxed">
                    No catalog packages are published yet. Describe the equipment or setup you need in Special Instructions below and our team will prepare a custom quote.
                  </div>
                )}

                <div className="pt-3 border-t border-[#5C6CA8]/14 space-y-2 text-xs">
                  <label className="text-[#18203B] font-semibold block">Power Supply Setup</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      { id: 'generator_needed', label: 'Standby Generator' },
                      { id: 'venue_power_available', label: 'Venue Power' },
                      { id: 'unsure', label: 'Need Advice' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPowerRequirement(p.id as typeof powerRequirement)}
                        className={`py-2.5 px-3 rounded-xl border text-center text-[11px] font-medium transition-all cursor-pointer ${
                          powerRequirement === p.id
                            ? 'btn-effect-shimmer font-semibold'
                            : 'bg-[#EBF3FC]/65 text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 text-xs pt-1">
                  <label className="text-[#18203B] font-semibold">Special Instructions (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Stage height, lighting mood, color theme..."
                    value={customRequests}
                    onChange={(e) => setCustomRequests(e.target.value)}
                    className="w-full bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl p-3 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E]"
                  />
                </div>
              </div>
            </div>

            {/* Right Summary Column with 3D Interactive Summary Preview */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5 min-w-0">
              <ParallaxTiltCard className="bg-white/95 rounded-3xl p-6 border border-[#5C6CA8]/22 shadow-[0_24px_60px_-24px_rgba(56,72,128,0.24)] text-[#18203B] space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold font-['Syne'] tracking-[-0.02em] text-[#18203B]">
                      Reservation Summary
                    </h3>
                    <p className="text-[11px] text-[#4E458E] font-semibold mt-0.5">
                      {eventType.toUpperCase()} • {durationDays} Day(s)
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-[#EFEAF9] border border-[#C3B4EE]/60 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4 text-[#4E458E]" />
                  </div>
                </div>

                {/* Live Interactive 3D Rig Model reacting to event type & guest capacity */}
                <Summary3DPreview
                  mode={eventType}
                  scaleFactor={0.85 + guestCount / 4000}
                  label="3D Reservation Model"
                  sublabel={`${guestCount} Guests • ${selectedServices.length} Services`}
                  heightClass="h-44"
                />

                <div className="space-y-2.5 border-t border-b border-[#5C6CA8]/14 py-4 text-xs">
                  <div className="flex justify-between text-[#566085]">
                    <span>Selected Services:</span>
                    <span className="font-semibold text-[#18203B] tabular-nums">{selectedServices.length} Item(s)</span>
                  </div>
                  <div className="flex justify-between text-[#566085]">
                    <span>Target Guests:</span>
                    <span className="font-semibold text-[#18203B] tabular-nums">{guestCount} Pax</span>
                  </div>
                  <div className="flex justify-between text-[#566085]">
                    <span>Rigging &amp; Transport:</span>
                    <span className="font-semibold text-[#B55432]">Included</span>
                  </div>
                  {activeEstimateTotal !== undefined && activeEstimateTotal > 0 && (
                    <div className="flex justify-between items-center pt-2 border-t border-[#5C6CA8]/12">
                      <span className="font-semibold text-[#4E458E]">Estimated Quote:</span>
                      <span className="font-mono tabular-nums font-extrabold text-[#18203B] text-sm">
                        {formatUGX(activeEstimateTotal)}
                      </span>
                    </div>
                  )}
                </div>

                {selectedServices.length === 0 && !activeEstimateTotal && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('quote')}
                    className="w-full min-h-[44px] py-2 px-4 rounded-xl bg-[#EFEAF9]/80 border border-[#C3B4EE]/60 text-xs font-semibold text-[#4E458E] hover:bg-[#EFEAF9] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>Open Instant UGX Quote Builder</span>
                  </button>
                )}

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  disabled={dateValidation ? !dateValidation.isValid : false}
                  className={`w-full py-3.5 px-5 font-semibold text-xs flex items-center justify-center gap-2 transition-all ${
                    dateValidation && !dateValidation.isValid
                      ? 'rounded-full bg-[#EBF3FC] text-[#566085] cursor-not-allowed border border-[#5C6CA8]/20'
                      : 'tactile-pill-btn cursor-pointer'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Confirm Reservation Request</span>
                </motion.button>

                <p className="text-[11px] text-[#566085] text-center">
                  Instant confirmation code generated upon request.
                </p>
              </ParallaxTiltCard>

              <div className="bg-white/92 rounded-3xl p-5 border border-[#5C6CA8]/18 text-[#18203B] space-y-3.5 text-xs shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-[#18203B]">Direct Support</span>
                  <span className="text-[10px] bg-[#E3F5EE] border border-[#96D7BE] text-[#1E6B52] font-semibold px-2.5 py-0.5 rounded-md">
                    Online
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <HoldToActionButton
                    variant="whatsapp"
                    compact
                    fullWidth
                    label="Hold WhatsApp"
                    holdingLabel="Opening"
                    href={COMPANY_CONTACT_INFO.whatsappUrl}
                    external
                  />
                  <HoldToActionButton
                    variant="call"
                    compact
                    fullWidth
                    label="Hold to Call"
                    holdingLabel="Dialing"
                    href={`tel:${COMPANY_CONTACT_INFO.primaryPhone}`}
                  />
                </div>

                <div className="pt-2.5 border-t border-[#5C6CA8]/14 text-[11px] text-[#566085] space-y-1.5">
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-[#4E458E] shrink-0" />
                    <span className="truncate">{COMPANY_CONTACT_INFO.email}</span>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#B55432] shrink-0" />
                    <span className="truncate">{COMPANY_CONTACT_INFO.address}</span>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* TAB 2: INSTANT INTERACTIVE QUOTE BUILDER */}
        {activeTab === 'quote' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <InstantQuoteBuilder onApplyQuote={() => setActiveTab('booking')} />
          </motion.div>
        )}

        {/* TAB 3: LIVE BOOKING STATUS & REFERENCE LOOKUP */}
        {activeTab === 'lookup' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <BookingLookupPanel />
          </motion.div>
        )}

        {/* TAB 4: INQUIRY FORM */}
        {activeTab === 'inquiry' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto"
          >
            <form
              onSubmit={handleInquirySubmit}
              className="bg-white/92 rounded-3xl p-6 sm:p-8 border border-[#5C6CA8]/20 shadow-xl text-[#18203B] space-y-5"
            >
              <input
                type="text"
                name="inquiry_security_check"
                value={inquiryHoneypot}
                onChange={(e) => setInquiryHoneypot(e.target.value)}
                className="hidden opacity-0 pointer-events-none absolute -left-[9999px]"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-xl font-bold font-['Syne'] tracking-[-0.02em] text-[#18203B]">
                  Send a Direct Message
                </h3>
                <p className="text-xs text-[#566085] mt-1">
                  Questions on custom tent sizes, staging trusses, or B2B peer hire?
                </p>
              </div>

              {inquirySent && (
                <div className="p-3 rounded-xl bg-[#E3F5EE] border border-[#96D7BE] text-[#1E6B52] text-xs">
                  Inquiry transmitted! Our coordinators will contact you shortly.
                </div>
              )}

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-[#18203B]">Your Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Bosco"
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3.5 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-[#18203B]">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="0752420911"
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3.5 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-[#18203B]">Email (Optional)</label>
                    <input
                      type="email"
                      placeholder="john@example.com"
                      value={inquiryEmail}
                      onChange={(e) => setInquiryEmail(e.target.value)}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3.5 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-[#18203B]">Subject</label>
                    <select
                      value={inquirySubject}
                      onChange={(e) => setInquirySubject(e.target.value)}
                      className="w-full h-11 bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl px-3 text-[#18203B] focus:outline-none focus:border-[#4E458E] cursor-pointer"
                    >
                      <option value="General Equipment Rental">General Equipment Rental</option>
                      <option value="B2B Tent Lending Wholesale">B2B Tent Lending / Peer Hire</option>
                      <option value="Corporate Event Tender">Corporate Event Tender</option>
                      <option value="Site Inspection Request">Site Inspection Request</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-[#18203B]">Message *</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe your equipment needs, dates, or venue..."
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    className="w-full bg-[#EBF3FC]/70 border border-[#5C6CA8]/20 rounded-xl p-3.5 text-[#18203B] placeholder-[#566085]/70 focus:outline-none focus:border-[#4E458E]"
                  />
                </div>

                <button type="submit" className="tactile-pill-btn w-full py-3.5 px-5 text-xs inline-flex items-center justify-center gap-2 cursor-pointer">
                  <Send className="w-4 h-4" />
                  <span>Send Quick Message</span>
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* FAQs Section */}
        <ScrollReveal className="max-w-2xl mx-auto space-y-4 pt-6" yOffset={30}>
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[#4E458E] text-[11px] font-semibold uppercase tracking-[0.16em]">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Frequently Asked Questions</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-['Syne'] tracking-[-0.03em] text-[#18203B]">
              Booking &amp; Rental FAQs
            </h3>
          </div>

          <div className="space-y-2.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-[#5C6CA8]/18 bg-white/90 rounded-2xl overflow-hidden transition-colors shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 text-left text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 text-[#18203B] cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#4E458E] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#566085] shrink-0" />
                    )}
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="p-4 pt-0 text-xs text-[#566085] leading-relaxed border-t border-[#5C6CA8]/12">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </div>

      <CelebrationSuccessModal
        isOpen={isCelebrationOpen}
        onClose={() => setIsCelebrationOpen(false)}
        booking={celebrationData}
        onNavigateHome={() => setCurrentPage('home')}
      />
    </div>
  );
};
