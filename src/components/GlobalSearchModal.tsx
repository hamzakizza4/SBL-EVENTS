import React, { useState, useEffect, useRef, useMemo, useCallback, useDeferredValue } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Page, Service, GalleryItem, InventoryItem, Booking, CalendarEvent, CallbackRequest, Testimonial } from '../types';
import { COMPANY_CONTACT_INFO, sblWeddingCoupleLogoImg } from '../data/mockData';
import { copyTextSafely, openExternalLink } from '../utils/browserSafe';
import { 
  Search, 
  X, 
  Sparkles, 
  Calendar, 
  Image as ImageIcon, 
  Users, 
  MessageSquareQuote, 
  Mail, 
  Lock, 
  Package, 
  ChevronRight, 
  ArrowUpRight, 
  Phone, 
  MessageCircle,
  Layers,
  HelpCircle,
  CornerDownLeft,
  Command,
  History,
  Building2,
  MapPin,
  ExternalLink,
  Flame,
  Tent,
  Zap,
  Tv,
  Volume2,
  Bath,
  Truck,
  Tag,
  SlidersHorizontal,
  ArrowRight,
  Sparkle,
  RotateCcw,
  Copy
} from 'lucide-react';

export type SearchCategoryType = 
  | 'all' 
  | 'clients' 
  | 'archive' 
  | 'service' 
  | 'inventory' 
  | 'gallery' 
  | 'page' 
  | 'action' 
  | 'faq';

export interface ServiceCategoryOption {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords: string[];
}

export const BASE_SERVICE_CATEGORIES: ServiceCategoryOption[] = [
  { id: 'all', label: 'All Service Categories', shortLabel: 'All Services', icon: Layers, keywords: ['all', 'every', 'fleet', 'gear'] },
  { id: 'tents', label: 'Mega Tents & Stages', shortLabel: 'Tents & Stages', icon: Tent, keywords: ['tent', 'tents', 'marquee', 'alpine', 'stage', 'truss', 'dome', 'canopy', 'shelter', 'catwalk'] },
  { id: 'lighting', label: 'Intelligent Lighting', shortLabel: 'Lighting & FX', icon: Zap, keywords: ['light', 'lighting', 'beam', 'spot', 'wash', 'moving head', 'dmx', 'laser', 'ambient', 'uplighting', 'fog'] },
  { id: 'screens', label: 'LED Video Screens', shortLabel: 'LED Screens', icon: Tv, keywords: ['screen', 'screens', 'led', 'video', 'display', 'p3.9', 'p2.6', 'wall', 'panel', 'visual'] },
  { id: 'sound-mc', label: 'Mobile Disco & Sound', shortLabel: 'Sound & Disco', icon: Volume2, keywords: ['sound', 'audio', 'disco', 'speaker', 'line array', 'mic', 'microphone', 'mc', 'dj', 'pa system', 'acoustic'] },
  { id: 'production', label: 'Decor & Planning', shortLabel: 'Decor & Planning', icon: Sparkle, keywords: ['decor', 'decoration', 'kwanjula', 'planning', 'stage decor', 'drape', 'flower', 'wedding', 'table', 'chair'] },
  { id: 'restrooms', label: 'Mobile Restrooms', shortLabel: 'Restrooms', icon: Bath, keywords: ['restroom', 'toilet', 'sanitation', 'mobile restroom', 'vip restroom', 'trailer', 'washroom', 'vanity'] },
  { id: 'b2b-lending', label: 'B2B Equipment Hire', shortLabel: 'B2B Hire', icon: Truck, keywords: ['b2b', 'hire', 'lending', 'wholesale', 'planner', 'sub-rental', 'generator', 'heavy equipment'] },
];

export interface RealtimeSuggestion {
  id: string;
  type: 'service-category' | 'service' | 'inventory' | 'client' | 'archive' | 'keyword';
  title: string;
  subtitle?: string;
  badge: string;
  badgeColor?: string;
  icon: React.ReactNode;
  actionText?: string;
  onApply: () => void;
}

export interface SearchResult {
  id: string;
  category: SearchCategoryType;
  categoryLabel: string;
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  icon: React.ReactNode;
  image?: string;
  highlightMeta?: string;
  clientData?: {
    name: string;
    phone: string;
    email?: string;
    company?: string;
    reference: string;
    date: string;
    location: string;
    guestCount?: number;
    eventType: string;
    status: string;
    paymentStatus?: string;
    estimatedTotal?: number;
    amountPaid?: number;
    balanceDue?: number;
    notes?: string;
    selectedServices?: string[];
  };
  archiveData?: {
    title: string;
    clientName?: string;
    date: string;
    location: string;
    attendees?: string;
    category: string;
    description: string;
    servicesProvided?: string[];
    isFeatured?: boolean;
    image: string;
  };
  serviceCategory?: string;
  serviceCategoryLabel?: string;
  serviceData?: {
    title: string;
    tagline: string;
    basePrice?: number;
    priceUnit?: string;
    capacity?: string;
    b2bAvailable?: boolean;
    image: string;
    features?: string[];
    serviceCategory?: string;
    serviceCategoryLabel?: string;
  };
  inventoryData?: {
    name: string;
    available: number;
    total: number;
    dailyRate?: number;
    unit: string;
    specs: string;
    image?: string;
    b2bEligible?: boolean;
  };
  searchIndex?: string;
  onSelect: () => void;
}

export const HighlightMatch: React.FC<{ text?: string; query: string; className?: string }> = React.memo(({ text, query, className }) => {
  if (!text) return null;
  const q = query.trim().toLowerCase();
  if (!q) return <span className={className}>{text}</span>;
  const idx = text.toLowerCase().indexOf(q);
  if (idx === -1) return <span className={className}>{text}</span>;
  const before = text.substring(0, idx);
  const match = text.substring(idx, idx + q.length);
  const after = text.substring(idx + q.length);
  return (
    <span className={className}>
      {before}
      <mark className="bg-[#FCE4D8] text-[#B55432] rounded-xs px-0.5 font-semibold not-italic">
        {match}
      </mark>
      {after}
    </span>
  );
});

export const POPULAR_SEARCH_SUGGESTIONS = [
  { label: 'Mega Tents', query: 'Mega Tents', icon: Tent, serviceCategory: 'tents' },
  { label: 'LED Screens', query: 'LED Screens', icon: Tv, serviceCategory: 'screens' },
  { label: 'Intelligent Lighting', query: 'Lighting', icon: Zap, serviceCategory: 'lighting' },
  { label: 'Mobile Disco & Sound', query: 'Sound', icon: Volume2, serviceCategory: 'sound-mc' },
  { label: 'Kwanjula Stages', query: 'Kwanjula', icon: Sparkle, serviceCategory: 'production' },
  { label: 'VIP Restrooms', query: 'Restroom', icon: Bath, serviceCategory: 'restrooms' },
  { label: '100kVA Generator', query: '100kVA', icon: Truck, serviceCategory: 'b2b-lending' },
  { label: 'Ref: SBL-2026-9042', query: 'SBL-2026-9042', icon: Users, serviceCategory: 'all' },
  { label: 'Speke Resort Munyonyo', query: 'Speke Resort', icon: MapPin, serviceCategory: 'all' },
];

export const GlobalSearchModal: React.FC = () => {
  const { 
    isSearchOpen, 
    closeSearch, 
    setCurrentPage, 
    openBookingModal, 
    services, 
    galleryItems, 
    inventory, 
    bookings,
    calendarEvents,
    callbackRequests,
    testimonials,
    openShortcuts,
    showToast,
    eventCategories
  } = useApp();

  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [activeCategory, setActiveCategory] = useState<SearchCategoryType>('all');
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<string>('all');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  const availableServiceCategories = useMemo<ServiceCategoryOption[]>(() => {
    const list = [...BASE_SERVICE_CATEGORIES];
    if (eventCategories && eventCategories.length > 0) {
      eventCategories.filter(c => c.active).forEach(cat => {
        if (!list.some(item => item.id === cat.slug)) {
          list.push({
            id: cat.slug,
            label: cat.name,
            shortLabel: cat.name.split(' ')[0] || cat.name,
            icon: Sparkle,
            keywords: [cat.name.toLowerCase(), cat.slug.toLowerCase(), ...(cat.recommendedServices || [])]
          });
        }
      });
    }
    return list;
  }, [eventCategories]);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previewCardRef = useRef<HTMLDivElement>(null);
  const specularGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      setSelectedIndex(0);
      setActiveCategory('all');
      setSelectedServiceCategory('all');
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [isSearchOpen]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!previewCardRef.current) return;
    const rect = previewCardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const normalizedX = (x / rect.width) * 2 - 1;
    const normalizedY = (y / rect.height) * 2 - 1;
    const rotateY = normalizedX * 8;
    const rotateX = -normalizedY * 8;
    previewCardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
    if (specularGlowRef.current) {
      specularGlowRef.current.style.background = `radial-gradient(circle at ${(x / rect.width) * 100}% ${(y / rect.height) * 100}%, rgba(195, 180, 238, 0.28) 0%, rgba(247, 184, 155, 0.16) 45%, transparent 72%)`;
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (previewCardRef.current) {
      previewCardRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }
    if (specularGlowRef.current) {
      specularGlowRef.current.style.background = 'radial-gradient(circle at 50% 50%, rgba(195, 180, 238, 0.22) 0%, transparent 65%)';
    }
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    void copyTextSafely(text);
    setCopiedRef(text);
    showToast('Copied to Clipboard', `${label}: "${text}" copied.`, 'success');
    setTimeout(() => setCopiedRef(null), 2500);
  };

  const allResults = useMemo<SearchResult[]>(() => {
    if (!isSearchOpen) return [];
    const results: SearchResult[] = [];

    // 1. CLIENT DETAILS & LIVE BOOKINGS
    bookings.forEach((b: Booking) => {
      const isSettled = b.paymentStatus === 'fully_paid';
      const isDeposit = b.paymentStatus === 'deposit_paid';
      const isOverdue = b.paymentStatus === 'overdue';

      const paymentBadge = isSettled 
        ? 'Fully Paid' 
        : isDeposit 
        ? 'Deposit Paid' 
        : isOverdue 
        ? 'Overdue Balance' 
        : 'Payment Pending';

      const badgeColor = isSettled 
        ? 'bg-[#E5F6EE] text-[#176443] border-[#8CD3B0]' 
        : isDeposit 
        ? 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]' 
        : isOverdue 
        ? 'bg-[#FDF0EB] text-[#B83B28] border-[#E89B82]' 
        : 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]';

      results.push({
        id: `client-${b.id}`,
        category: 'clients',
        categoryLabel: 'Client Record & Booking',
        title: b.clientName,
        subtitle: `Ref: ${b.referenceNumber} • ${b.location} • ${b.eventDate} • ${b.guestCount || 0} Guests`,
        badge: paymentBadge,
        badgeColor,
        icon: <Users className="w-4 h-4 text-[#4E458E]" />,
        highlightMeta: `${b.phone} ${b.email} ${b.referenceNumber} ${b.companyName || ''}`,
        clientData: {
          name: b.clientName,
          phone: b.phone,
          email: b.email,
          company: b.companyName,
          reference: b.referenceNumber,
          date: b.eventDate,
          location: b.location,
          guestCount: b.guestCount,
          eventType: b.eventType,
          status: b.status,
          paymentStatus: b.paymentStatus,
          estimatedTotal: b.estimatedTotal,
          amountPaid: b.amountPaid,
          balanceDue: b.balanceDue,
          notes: b.notes || b.customRequests,
          selectedServices: b.selectedServices
        },
        onSelect: () => {
          setCurrentPage('admin');
          closeSearch();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast('Client Ledger Opened', `Loaded record for ${b.clientName} (${b.referenceNumber}) in Admin Portal.`, 'info');
        }
      });
    });

    // 1b. Callback Leads & Client Contacts
    callbackRequests.forEach((cb: CallbackRequest) => {
      results.push({
        id: `callback-${cb.id}`,
        category: 'clients',
        categoryLabel: 'Client Inquiries & Callbacks',
        title: cb.clientName,
        subtitle: `Phone: ${cb.phone} • Interest: ${cb.eventInterest}`,
        badge: `Lead: ${cb.status.toUpperCase()}`,
        badgeColor: cb.status === 'called' ? 'bg-[#E5F6EE] text-[#176443] border-[#8CD3B0]' : 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B]',
        icon: <Phone className="w-4 h-4 text-[#2B5C8F]" />,
        highlightMeta: `${cb.phone} ${cb.eventInterest} ${cb.notes || ''}`,
        clientData: {
          name: cb.clientName,
          phone: cb.phone,
          reference: `LEAD-${cb.id.substring(0, 6).toUpperCase()}`,
          date: cb.createdAt || 'Recent Lead',
          location: 'Uganda Client Queue',
          eventType: cb.eventInterest,
          status: cb.status,
          notes: cb.notes
        },
        onSelect: () => {
          setCurrentPage('admin');
          closeSearch();
          showToast('Lead Queue', `Viewing callback record for ${cb.clientName}.`, 'info');
        }
      });
    });

    // 2. HISTORICAL EVENT ARCHIVES & SHOWCASES
    galleryItems.forEach((gal: GalleryItem) => {
      results.push({
        id: `archive-${gal.id}`,
        category: 'archive',
        categoryLabel: 'Historical Event Archive',
        title: gal.title,
        subtitle: `${gal.location} • ${gal.date} • ${gal.attendees || 'Grand Setup'} • ${gal.category.toUpperCase()}`,
        badge: gal.badge || 'Archive Verified',
        badgeColor: 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]',
        icon: <History className="w-4 h-4 text-[#4E458E]" />,
        image: gal.image,
        highlightMeta: `${gal.clientName || ''} ${gal.description} ${gal.servicesProvided?.join(' ') || ''}`,
        archiveData: {
          title: gal.title,
          clientName: gal.clientName,
          date: gal.date,
          location: gal.location,
          attendees: gal.attendees,
          category: gal.category,
          description: gal.description,
          servicesProvided: gal.servicesProvided,
          isFeatured: gal.isFeaturedRealSetup,
          image: gal.image
        },
        onSelect: () => {
          setCurrentPage('gallery');
          closeSearch();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast('Event Archive Opened', `Loaded "${gal.title}" in Events Done Gallery.`, 'info');
        }
      });
    });

    // 2b. Historical Calendar Events
    calendarEvents.forEach((evt: CalendarEvent) => {
      results.push({
        id: `cal-archive-${evt.id}`,
        category: 'archive',
        categoryLabel: 'Event Schedule Archive',
        title: evt.title,
        subtitle: `${evt.location} • ${evt.startDate} to ${evt.endDate} • ${evt.eventType.toUpperCase()}`,
        badge: evt.status === 'booked' ? 'Official Event' : 'Showcase',
        badgeColor: evt.status === 'booked' ? 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]' : 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B]',
        icon: <Calendar className="w-4 h-4 text-[#2B5C8F]" />,
        highlightMeta: `${evt.clientName || ''} ${evt.location} ${evt.servicesSummary?.join(' ') || ''} ${evt.publicDescription || ''}`,
        archiveData: {
          title: evt.title,
          clientName: evt.clientName,
          date: `${evt.startDate} — ${evt.endDate}`,
          location: evt.location,
          attendees: evt.guestCount ? `${evt.guestCount} Guests` : undefined,
          category: evt.eventType,
          description: evt.publicDescription || `Scheduled event with ${evt.servicesSummary?.join(', ') || 'full production fleet'}.`,
          servicesProvided: evt.servicesSummary,
          image: services[0]?.image || ''
        },
        onSelect: () => {
          setCurrentPage('calendar');
          closeSearch();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    // 3. SERVICES & PRODUCTION RIGS
    services.forEach((srv: Service) => {
      const catOption = availableServiceCategories.find(c => c.id === srv.category);
      const catLabel = catOption?.label || (srv.category ? srv.category.toUpperCase() : 'General Service');

      results.push({
        id: `service-${srv.id}`,
        category: 'service',
        categoryLabel: 'Services & Rigging',
        serviceCategory: srv.category,
        serviceCategoryLabel: catLabel,
        title: srv.title,
        subtitle: `${srv.capacityOrScale || 'All Scales'} • ${srv.tagline}`,
        badge: srv.b2bAvailable ? 'B2B Wholesale' : 'Production Fleet',
        badgeColor: 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]',
        icon: <Package className="w-4 h-4 text-[#4E458E]" />,
        image: srv.image,
        highlightMeta: `${srv.fullDesc} ${srv.shortDesc} ${srv.features.join(' ')} ${srv.category} ${catLabel}`,
        serviceData: {
          title: srv.title,
          tagline: srv.tagline,
          basePrice: srv.basePrice,
          priceUnit: srv.priceUnit,
          capacity: srv.capacityOrScale,
          b2bAvailable: srv.b2bAvailable,
          image: srv.image,
          features: srv.features,
          serviceCategory: srv.category,
          serviceCategoryLabel: catLabel
        },
        onSelect: () => {
          setCurrentPage('home');
          closeSearch();
          setTimeout(() => {
            const el = document.getElementById('featured-equipment-fleet') || document.getElementById('home-view');
            el?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      });
    });

    // 4. WAREHOUSE INVENTORY FLEET
    const invToServiceCatMap: Record<string, string> = {
      'Tents & Structures': 'tents',
      'Video & Screens': 'screens',
      'Audio & Sound': 'sound-mc',
      'Staging & Truss': 'tents',
      'Restrooms & Sanitation': 'restrooms',
      'Lighting & FX': 'lighting',
      'Decoration & Seating': 'production',
      'Power & Logistics': 'b2b-lending'
    };

    inventory.forEach((inv: InventoryItem) => {
      const srvCat = invToServiceCatMap[inv.category] || 'b2b-lending';
      const catOption = availableServiceCategories.find(c => c.id === srvCat);

      results.push({
        id: `inventory-${inv.id}`,
        category: 'inventory',
        categoryLabel: 'Warehouse Fleet Inventory',
        serviceCategory: srvCat,
        serviceCategoryLabel: catOption?.label || inv.category,
        title: inv.name,
        subtitle: `Rate: UGX ${inv.dailyRate?.toLocaleString()} ${inv.unit} • ${inv.specs}`,
        badge: `${inv.availableQuantity}/${inv.totalQuantity} In Stock`,
        badgeColor: inv.availableQuantity > 0 ? 'bg-[#E5F6EE] text-[#176443] border-[#8CD3B0]' : 'bg-[#FDF0EB] text-[#B83B28] border-[#E89B82]',
        icon: <Layers className="w-4 h-4 text-[#2B5C8F]" />,
        image: inv.image,
        highlightMeta: `${inv.category} ${inv.specs} ${inv.unit} ${catOption?.label || ''}`,
        inventoryData: {
          name: inv.name,
          available: inv.availableQuantity,
          total: inv.totalQuantity,
          dailyRate: inv.dailyRate,
          unit: inv.unit,
          specs: inv.specs,
          image: inv.image,
          b2bEligible: inv.b2bEligible
        },
        onSelect: () => {
          setCurrentPage('calendar');
          closeSearch();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    // 5. TESTIMONIALS & REVIEWS
    testimonials.forEach((t: Testimonial) => {
      results.push({
        id: `testimonial-${t.id}`,
        category: 'archive',
        categoryLabel: 'Client Testimonial & Review',
        title: `${t.author} (${t.companyOrEvent})`,
        subtitle: `"${t.content.substring(0, 90)}..." • Rating: ${t.rating}/5 ★`,
        badge: 'Verified Client',
        badgeColor: 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]',
        icon: <MessageSquareQuote className="w-4 h-4 text-[#B55432]" />,
        highlightMeta: `${t.content} ${t.role} ${t.companyOrEvent}`,
        onSelect: () => {
          setCurrentPage('testimonials');
          closeSearch();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    // 6. QUICK PAGES
    const pages: { id: Page; label: string; desc: string; icon: React.ReactNode }[] = [
      { id: 'home', label: 'Home Page', desc: 'SBL landing page, live rigging reel, equipment showcase', icon: <Sparkles className="w-4 h-4 text-[#4E458E]" /> },
      { id: 'gallery', label: 'Events Done (Showcase Archive)', desc: 'Real setups, Kwanjula royal stages, wedding domes, concert rigs', icon: <ImageIcon className="w-4 h-4 text-[#2B5C8F]" /> },
      { id: 'calendar', label: 'Live Calendar & Logistics Stock', desc: 'Real-time schedule check, rigging availability, 2-day buffer status', icon: <Calendar className="w-4 h-4 text-[#4E458E]" /> },
      { id: 'about', label: 'About SBL Events', desc: 'Our journey, founder story, rigging engineers, warehouse hub', icon: <Users className="w-4 h-4 text-[#B55432]" /> },
      { id: 'testimonials', label: 'Client Reviews', desc: 'Verified client feedback from weddings, crusades & corporate galas', icon: <MessageSquareQuote className="w-4 h-4 text-[#4E458E]" /> },
      { id: 'contact', label: 'Book Event & Transparent Estimator', desc: 'Transparent pricing calculator, booking wizard, direct callback', icon: <Mail className="w-4 h-4 text-[#2B5C8F]" /> },
      { id: 'admin', label: 'Admin & Employee Ledger Portal', desc: 'Management login, schedule manager, inventory rates, billing ledger', icon: <Lock className="w-4 h-4 text-[#B55432]" /> },
    ];

    pages.forEach(p => {
      results.push({
        id: `page-${p.id}`,
        category: 'page',
        categoryLabel: 'Quick Navigation',
        title: p.label,
        subtitle: p.desc,
        icon: p.icon,
        badge: 'Page View',
        badgeColor: 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]',
        onSelect: () => {
          setCurrentPage(p.id);
          closeSearch();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    // 7. INSTANT ACTIONS & HOTLINES
    results.push({
      id: 'action-book-event',
      category: 'action',
      categoryLabel: 'Instant Operations',
      title: 'Book Event / Reserve Equipment',
      subtitle: 'Launch instant reservation wizard with live rate calculations',
      icon: <Calendar className="w-4 h-4 text-[#4E458E]" />,
      badge: 'Interactive Wizard',
      badgeColor: 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B]',
      onSelect: () => {
        closeSearch();
        openBookingModal();
      }
    });

    results.push({
      id: 'action-whatsapp-direct',
      category: 'action',
      categoryLabel: 'Instant Operations',
      title: 'Chat on WhatsApp Direct',
      subtitle: `Instant chat with SBL Operations (${COMPANY_CONTACT_INFO.whatsappDisplay})`,
      icon: <MessageCircle className="w-4 h-4 text-[#2B5C8F]" />,
      badge: 'Live 24/7 Chat',
      badgeColor: 'bg-[#E5F6EE] text-[#176443] border-[#8CD3B0]',
      onSelect: () => {
        closeSearch();
        openExternalLink(COMPANY_CONTACT_INFO.whatsappUrl);
      }
    });

    results.push({
      id: 'action-call-hotline',
      category: 'action',
      categoryLabel: 'Instant Operations',
      title: 'Call Technical Dispatch Line',
      subtitle: `Call ${COMPANY_CONTACT_INFO.phoneDisplay} (24/7 Dispatch Hotline)`,
      icon: <Phone className="w-4 h-4 text-[#4E458E]" />,
      badge: 'Hotline Voice',
      badgeColor: 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]',
      onSelect: () => {
        closeSearch();
        window.location.href = `tel:${COMPANY_CONTACT_INFO.primaryPhone}`;
      }
    });

    results.push({
      id: 'action-email-dispatch',
      category: 'action',
      categoryLabel: 'Instant Operations',
      title: `Email Dispatch Inquiries (${COMPANY_CONTACT_INFO.email})`,
      subtitle: `Open email client to send direct quotation or equipment booking inquiry to ${COMPANY_CONTACT_INFO.email}`,
      icon: <Mail className="w-4 h-4 text-[#B55432]" />,
      badge: 'Direct Mail Dispatch',
      badgeColor: 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]',
      onSelect: () => {
        closeSearch();
        window.location.href = `mailto:${COMPANY_CONTACT_INFO.email}?subject=SBL%20Events%20Inquiry%20%26%20Quotation%20Request`;
      }
    });

    results.push({
      id: 'action-view-shortcuts',
      category: 'action',
      categoryLabel: 'Instant Operations',
      title: 'View Keyboard Shortcuts',
      subtitle: 'Open full accessibility keyboard navigation cheatsheet',
      icon: <Command className="w-4 h-4 text-[#4E458E]" />,
      badge: 'Command Helper',
      badgeColor: 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]',
      onSelect: () => {
        closeSearch();
        openShortcuts();
      }
    });

    // 8. COMMON FAQS
    const faqs = [
      { q: 'How far in advance should we reserve tents?', a: 'We recommend booking 2 to 4 weeks ahead for mega tents and kwanjula setups.' },
      { q: 'Do you offer B2B equipment lending to event planners?', a: 'Yes, wholesale rates on tents, trusses, sound systems and screens.' },
      { q: 'How do you secure structures in heavy rain and storms?', a: 'Heavy concrete ballasts and certified steel earth anchors.' },
      { q: 'Do you provide standby silent generators?', a: 'Yes, 50kVA, 100kVA and 150kVA Cummins super-silent diesel generators.' },
      { q: 'What is the official email for quotations and confirmations?', a: COMPANY_CONTACT_INFO.email },
      { q: 'Where are SBL logistics hubs located?', a: 'Centrally located in Masaka City and Lwengo District, serving all of Uganda.' }
    ];

    faqs.forEach((faq, idx) => {
      results.push({
        id: `faq-${idx}`,
        category: 'faq',
        categoryLabel: 'FAQs & Documentation',
        title: faq.q,
        subtitle: faq.a,
        icon: <HelpCircle className="w-4 h-4 text-[#2B5C8F]" />,
        badge: 'FAQ Answer',
        badgeColor: 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]',
        onSelect: () => {
          setCurrentPage('contact');
          closeSearch();
        }
      });
    });

    results.forEach(item => {
      item.searchIndex = `${item.title} ${item.subtitle || ''} ${item.highlightMeta || ''} ${item.categoryLabel} ${item.badge || ''} ${item.serviceCategoryLabel || ''}`.toLowerCase();
    });

    return results;
  }, [isSearchOpen, bookings, callbackRequests, galleryItems, calendarEvents, services, inventory, testimonials, availableServiceCategories, setCurrentPage, closeSearch, openBookingModal, openShortcuts, showToast]);

  const queryClean = deferredQuery.trim().toLowerCase();
  
  const filteredResults = useMemo(() => {
    if (!isSearchOpen || allResults.length === 0) return [];
    const tokens = queryClean ? queryClean.split(/\s+/).filter(Boolean) : [];

    return allResults.filter(item => {
      const matchesCategory = 
        activeCategory === 'all' || 
        item.category === activeCategory ||
        (activeCategory === 'gallery' && item.category === 'archive');

      if (!matchesCategory) return false;

      if (selectedServiceCategory !== 'all') {
        if (item.category === 'service') {
          const matchesDirect = item.serviceCategory === selectedServiceCategory;
          const customCat = eventCategories?.find(c => c.slug === selectedServiceCategory);
          const matchesCustom = customCat && customCat.recommendedServices?.some(id => item.id.includes(id));
          if (!matchesDirect && !matchesCustom) return false;
        } else if (item.serviceCategory) {
          if (item.serviceCategory !== selectedServiceCategory) return false;
        } else if (activeCategory === 'service') {
          return false;
        }
      }

      if (tokens.length === 0) return true;

      const idx = item.searchIndex || '';
      for (let i = 0; i < tokens.length; i++) {
        if (!idx.includes(tokens[i])) return false;
      }

      return true;
    });
  }, [allResults, activeCategory, selectedServiceCategory, queryClean, eventCategories, isSearchOpen]);

  const realtimeSuggestions = useMemo<RealtimeSuggestion[]>(() => {
    if (!isSearchOpen) return [];
    const q = queryClean;
    if (!q) return [];

    const suggestions: RealtimeSuggestion[] = [];

    availableServiceCategories.forEach(cat => {
      if (cat.id === 'all') return;
      const matchesLabel = cat.label.toLowerCase().includes(q);
      const matchesShort = cat.shortLabel.toLowerCase().includes(q);
      const matchesKeyword = cat.keywords.some(k => k.includes(q) || q.includes(k));

      if (matchesLabel || matchesShort || matchesKeyword) {
        const IconComponent = cat.icon;
        const count = services.filter(s => s.category === cat.id).length;
        suggestions.push({
          id: `sug-cat-${cat.id}`,
          type: 'service-category',
          title: `Filter Category: ${cat.label}`,
          subtitle: `${count} Production Services • Rigging & Equipment`,
          badge: 'Category Filter',
          badgeColor: 'bg-[#FCE4D8] text-[#B55432] font-bold border-[#F7B89B]',
          icon: <IconComponent className="w-3.5 h-3.5 text-[#4E458E]" />,
          actionText: 'Apply Filter',
          onApply: () => {
            setSelectedServiceCategory(cat.id);
            setActiveCategory('service');
            setSelectedIndex(0);
            showToast('Category Filter Applied', `Showing results in "${cat.label}".`, 'info');
          }
        });
      }
    });

    services.forEach(srv => {
      if (
        srv.title.toLowerCase().includes(q) || 
        srv.tagline.toLowerCase().includes(q) || 
        srv.features.some(f => f.toLowerCase().includes(q))
      ) {
        suggestions.push({
          id: `sug-srv-${srv.id}`,
          type: 'service',
          title: srv.title,
          subtitle: srv.tagline,
          badge: 'Service',
          badgeColor: 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]',
          icon: <Package className="w-3.5 h-3.5 text-[#4E458E]" />,
          actionText: 'Select',
          onApply: () => {
            setQuery(srv.title);
            setSelectedServiceCategory(srv.category);
            setActiveCategory('service');
            setSelectedIndex(0);
          }
        });
      }
    });

    bookings.forEach(b => {
      const matchName = b.clientName.toLowerCase().includes(q);
      const matchRef = b.referenceNumber.toLowerCase().includes(q);
      const matchLoc = b.location.toLowerCase().includes(q);
      if (matchName || matchRef || matchLoc) {
        suggestions.push({
          id: `sug-bkg-${b.id}`,
          type: 'client',
          title: b.clientName,
          subtitle: `Ref: ${b.referenceNumber} • ${b.location} (${b.eventDate})`,
          badge: 'Client Record',
          badgeColor: 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]',
          icon: <Users className="w-3.5 h-3.5 text-[#4E458E]" />,
          actionText: 'Open',
          onApply: () => {
            setQuery(b.clientName);
            setActiveCategory('clients');
            setSelectedIndex(0);
          }
        });
      }
    });

    inventory.forEach(inv => {
      if (
        inv.name.toLowerCase().includes(q) || 
        inv.specs.toLowerCase().includes(q) || 
        inv.category.toLowerCase().includes(q)
      ) {
        suggestions.push({
          id: `sug-inv-${inv.id}`,
          type: 'inventory',
          title: inv.name,
          subtitle: `${inv.specs} • Stock: ${inv.availableQuantity}/${inv.totalQuantity}`,
          badge: 'Warehouse Fleet',
          badgeColor: 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]',
          icon: <Layers className="w-3.5 h-3.5 text-[#2B5C8F]" />,
          actionText: 'Inspect',
          onApply: () => {
            setQuery(inv.name);
            setActiveCategory('inventory');
            setSelectedIndex(0);
          }
        });
      }
    });

    galleryItems.forEach(gal => {
      if (gal.title.toLowerCase().includes(q) || gal.description.toLowerCase().includes(q)) {
        suggestions.push({
          id: `sug-gal-${gal.id}`,
          type: 'archive',
          title: gal.title,
          subtitle: `${gal.category.toUpperCase()} • ${gal.date}`,
          badge: 'Event Archive',
          badgeColor: 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B]',
          icon: <History className="w-3.5 h-3.5 text-[#B55432]" />,
          actionText: 'View',
          onApply: () => {
            setQuery(gal.title);
            setActiveCategory('archive');
            setSelectedIndex(0);
          }
        });
      }
    });

    return suggestions.slice(0, 6);
  }, [isSearchOpen, queryClean, availableServiceCategories, services, bookings, inventory, galleryItems, showToast]);

  const visibleResults = useMemo(() => filteredResults.slice(0, 30), [filteredResults]);

  useEffect(() => {
    if (selectedIndex >= filteredResults.length) {
      setSelectedIndex(0);
    }
  }, [filteredResults.length, selectedIndex]);

  const activeResult = filteredResults[selectedIndex] || filteredResults[0];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab' && realtimeSuggestions.length > 0) {
      e.preventDefault();
      realtimeSuggestions[0].onApply();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (filteredResults.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + (filteredResults.length || 1)) % (filteredResults.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredResults[selectedIndex]) {
        filteredResults[selectedIndex].onSelect();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
    }
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: allResults.length,
      clients: 0,
      archive: 0,
      service: 0,
      inventory: 0,
      page: 0,
      action: 0,
      faq: 0,
    };
    for (let i = 0; i < allResults.length; i++) {
      const cat = allResults[i].category;
      if (counts[cat] !== undefined) {
        counts[cat]++;
      }
    }
    return counts;
  }, [allResults]);

  const categories = useMemo(() => [
    { id: 'all' as SearchCategoryType, label: 'All Intelligence', count: categoryCounts.all, icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'clients' as SearchCategoryType, label: 'Client Records', count: categoryCounts.clients, icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'archive' as SearchCategoryType, label: 'Historical Archives', count: categoryCounts.archive, icon: <History className="w-3.5 h-3.5" /> },
    { id: 'service' as SearchCategoryType, label: 'Services & Rigging', count: categoryCounts.service, icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'inventory' as SearchCategoryType, label: 'Warehouse Fleet', count: categoryCounts.inventory, icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'page' as SearchCategoryType, label: 'Navigation', count: categoryCounts.page, icon: <ExternalLink className="w-3.5 h-3.5" /> },
    { id: 'action' as SearchCategoryType, label: 'Actions', count: categoryCounts.action, icon: <Flame className="w-3.5 h-3.5" /> },
    { id: 'faq' as SearchCategoryType, label: 'FAQs', count: categoryCounts.faq, icon: <HelpCircle className="w-3.5 h-3.5" /> },
  ], [categoryCounts]);

  if (!isSearchOpen) return null;

  return (
    <AnimatePresence>
      <div
        id="global-search-modal-overlay"
        className="fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-14 md:pt-16 px-3 sm:px-6 bg-[#18203B]/45 backdrop-blur-xl transition-all"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeSearch();
        }}
      >
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-gradient-to-tr from-[#9CC8EC]/25 via-[#C3B4EE]/20 to-[#F7B89B]/15 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20, rotateX: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20, rotateX: 6 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          style={{ perspective: 1200 }}
          className="relative max-w-5xl w-full rounded-3xl overflow-hidden border border-[#5C6CA8]/22 bg-[#F9FBFF] text-[#18203B] shadow-[0_32px_90px_rgba(36,52,102,0.3)] flex flex-col max-h-[88vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Bar */}
          <div className="p-4 sm:p-5 border-b border-[#5C6CA8]/15 bg-gradient-to-r from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8]/60 text-[#18203B] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 relative overflow-hidden">
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-11 h-11 rounded-2xl bg-white border border-[#5C6CA8]/20 p-1 flex items-center justify-center shrink-0 shadow-sm group">
                <img
                  src={sblWeddingCoupleLogoImg}
                  alt="SBL Events"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain transition-transform group-hover:scale-110"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold tracking-[-0.02em] font-['Syne'] text-[#18203B]">
                    SBL Global Intelligence &amp; Archive Search
                  </h3>
                  <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/85 text-[#4E458E] border border-[#C3B4EE]">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>3D Live Sync</span>
                  </span>
                </div>
                <p className="text-[11px] text-[#566085]">
                  Instant search across client ledgers, historical setups, bookings, equipment &amp; archives
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2 relative z-10">
              <div className="hidden lg:flex items-center gap-1 text-[11px] text-[#566085] bg-white/80 border border-[#5C6CA8]/20 px-2.5 py-1 rounded-xl">
                <span>Navigate:</span>
                <kbd className="px-1.5 py-0.5 rounded bg-[#EBF3FC] text-[10px] font-mono text-[#4E458E]">↑</kbd>
                <kbd className="px-1.5 py-0.5 rounded bg-[#EBF3FC] text-[10px] font-mono text-[#4E458E]">↓</kbd>
                <span className="ml-1">Select:</span>
                <kbd className="px-1.5 py-0.5 rounded bg-[#EBF3FC] text-[10px] font-mono text-[#4E458E]">↵</kbd>
              </div>

              <button
                type="button"
                onClick={closeSearch}
                className="btn-effect-magnetic-outline p-2 text-[#566085] hover:text-[#18203B] cursor-pointer"
                title="Close search (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search Input Box */}
          <div className="p-3 sm:p-4 bg-[#F9FBFF] border-b border-[#5C6CA8]/15 relative">
            <div className="relative flex items-center bg-white rounded-2xl border border-[#5C6CA8]/22 focus-within:border-[#4E458E] focus-within:ring-2 focus-within:ring-[#C3B4EE]/35 transition-all">
              <div className="pl-4 pr-2 text-[#4E458E] flex items-center justify-center">
                <Search className="w-5 h-5" />
              </div>

              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search clients (Dr. Sarah, Patrick, Mukasa), event archives (Kwanjula, Masaka, Gala), ref numbers (SBL-2026), mega tents, sound, LED..."
                className="w-full py-3 sm:py-3.5 pr-4 bg-transparent text-[#18203B] placeholder:text-[#566085]/65 text-xs sm:text-sm font-medium focus:outline-none"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="mr-3 p-1.5 rounded-lg bg-[#EBF3FC] hover:bg-[#EFEAF9] text-[#566085] hover:text-[#18203B] transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Real-time Dynamic Suggestions Tray */}
            {realtimeSuggestions.length > 0 && (
              <div className="mt-2.5 p-2.5 rounded-2xl bg-[#EFEAF9]/70 border border-[#C3B4EE]/55">
                <div className="flex items-center justify-between gap-2 mb-1.5 px-1 text-[11px] font-semibold text-[#4E458E]">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#B55432] animate-spin" />
                    <span>Real-Time Suggestions ({realtimeSuggestions.length}):</span>
                  </div>
                  <span className="hidden sm:inline-block text-[10px] text-[#566085] font-mono">
                    Press <kbd className="px-1 py-0.5 rounded bg-white border border-[#5C6CA8]/20 text-[#4E458E]">Tab</kbd> to apply top match
                  </span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {realtimeSuggestions.map((sug) => (
                    <button
                      key={sug.id}
                      type="button"
                      onClick={sug.onApply}
                      className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#EBF3FC] border border-[#5C6CA8]/18 hover:border-[#4E458E]/45 text-left transition-all flex items-center gap-2 shrink-0 group cursor-pointer"
                    >
                      <div className="p-1 rounded-lg bg-[#EBF3FC] border border-[#5C6CA8]/15 group-hover:scale-110 transition-transform">
                        {sug.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#18203B] group-hover:text-[#4E458E] transition-colors">
                            <HighlightMatch text={sug.title} query={query} />
                          </span>
                          <span className={`text-[9px] font-semibold px-1.5 py-0.2 rounded-md border ${sug.badgeColor || 'bg-[#EBF3FC] text-[#566085] border-[#5C6CA8]/20'}`}>
                            {sug.badge}
                          </span>
                        </div>
                        {sug.subtitle && (
                          <p className="text-[10px] text-[#566085] truncate max-w-[180px]">
                            {sug.subtitle}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="w-3 h-3 text-[#4E458E] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0 ml-0.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Popular Searches */}
            {!queryClean && (
              <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
                <span className="text-[11px] font-semibold text-[#566085] shrink-0 flex items-center gap-1 pl-1">
                  <Sparkles className="w-3 h-3 text-[#B55432]" />
                  <span>Popular:</span>
                </span>
                {POPULAR_SEARCH_SUGGESTIONS.map(pop => {
                  const Icon = pop.icon;
                  return (
                    <button
                      key={pop.label}
                      type="button"
                      onClick={() => {
                        setQuery(pop.query);
                        if (pop.serviceCategory !== 'all') {
                          setSelectedServiceCategory(pop.serviceCategory);
                        }
                        setSelectedIndex(0);
                      }}
                      className="btn-effect-magnetic-outline px-2.5 py-1 text-[11px] font-medium whitespace-nowrap flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Icon className="w-3 h-3 text-[#4E458E]" />
                      <span>{pop.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Primary Category Tabs */}
            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categories.map(cat => {
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setSelectedIndex(0);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer border ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#273668] to-[#4E458E] text-white border-[#4E458E] font-semibold shadow-sm'
                        : 'bg-white hover:bg-[#EBF3FC] text-[#566085] hover:text-[#18203B] border-[#5C6CA8]/18'
                    }`}
                  >
                    {cat.icon}
                    <span>{cat.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                      isSelected ? 'bg-white/20 text-white font-bold' : 'bg-[#EBF3FC] text-[#566085]'
                    }`}>
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Service Category Filter Bar */}
            <div className="mt-2.5 pt-2.5 border-t border-[#5C6CA8]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#4E458E] shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#B55432]" />
                <span>Filter by Service Category:</span>
                {selectedServiceCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedServiceCategory('all');
                      setSelectedIndex(0);
                    }}
                    className="ml-2 inline-flex items-center gap-1 text-[10px] font-medium text-[#566085] hover:text-[#18203B] underline cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    Reset
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {availableServiceCategories.map(svcCat => {
                  const isCatSelected = selectedServiceCategory === svcCat.id;
                  const Icon = svcCat.icon;
                  const count = svcCat.id === 'all'
                    ? services.length
                    : services.filter(s => s.category === svcCat.id).length;

                  return (
                    <button
                      key={svcCat.id}
                      type="button"
                      onClick={() => {
                        setSelectedServiceCategory(svcCat.id);
                        if (activeCategory !== 'all' && activeCategory !== 'service' && activeCategory !== 'inventory') {
                          setActiveCategory('service');
                        }
                        setSelectedIndex(0);
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shrink-0 border ${
                        isCatSelected
                          ? 'bg-[#FCE4D8] text-[#B55432] font-semibold border-[#F7B89B]'
                          : 'bg-white hover:bg-[#EFEAF9] text-[#566085] hover:text-[#18203B] border-[#5C6CA8]/18'
                      }`}
                      title={svcCat.label}
                    >
                      <Icon className={`w-3 h-3 ${isCatSelected ? 'text-[#B55432]' : 'text-[#4E458E]'}`} />
                      <span>{svcCat.shortLabel || svcCat.label}</span>
                      {count > 0 && (
                        <span className={`text-[9px] px-1 py-0.1 rounded ${
                          isCatSelected ? 'bg-[#B55432]/15 text-[#B55432] font-bold' : 'bg-[#EBF3FC] text-[#566085]'
                        }`}>
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main Dual-Pane Interactive Layout */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden min-h-[380px] max-h-[58vh]">
            {/* Left Column: Results List */}
            <div
              ref={listRef}
              className="lg:col-span-7 p-2.5 sm:p-3.5 overflow-y-auto space-y-1.5 border-b lg:border-b-0 lg:border-r border-[#5C6CA8]/15 max-h-[40vh] lg:max-h-full bg-[#EBF3FC]/55"
            >
              <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-[#566085] uppercase tracking-[0.14em]">
                <div className="flex items-center gap-2">
                  <span>Matching Records ({filteredResults.length})</span>
                  {selectedServiceCategory !== 'all' && (
                    <span className="text-[10px] font-medium text-[#4E458E] px-1.5 py-0.5 rounded bg-white border border-[#5C6CA8]/20">
                      Category: {availableServiceCategories.find(c => c.id === selectedServiceCategory)?.shortLabel || selectedServiceCategory}
                    </span>
                  )}
                </div>
                {queryClean && <span className="text-[#4E458E] lowercase font-normal">query: &ldquo;{queryClean}&rdquo;</span>}
              </div>

              {filteredResults.length === 0 ? (
                <div className="p-8 text-center space-y-3 text-[#566085]">
                  <HelpCircle className="w-10 h-10 mx-auto opacity-50 text-[#4E458E]" />
                  <p className="text-sm font-bold text-[#18203B]">No results matching &ldquo;{query}&rdquo;</p>
                  <p className="text-xs text-[#566085] max-w-sm mx-auto">
                    Try clearing category filters or searching by client name (<strong className="text-[#4E458E]">Dr. Sarah</strong>, <strong className="text-[#4E458E]">Kenneth</strong>), reference code (<strong className="text-[#2B5C8F]">SBL-2026</strong>), city (<strong className="text-[#B55432]">Masaka</strong>, <strong className="text-[#B55432]">Munyonyo</strong>), or equipment (<strong className="text-[#4E458E]">Mega Tents</strong>, <strong className="text-[#4E458E]">Line Array</strong>).
                  </p>
                  {selectedServiceCategory !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedServiceCategory('all')}
                      className="btn-effect-shimmer mt-2 px-4 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Category Filter</span>
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {visibleResults.map((result, index) => {
                    const isSelected = selectedIndex === index;
                    return (
                      <div
                        key={result.id}
                        onClick={() => result.onSelect()}
                        onMouseEnter={() => setSelectedIndex(index)}
                        className={`w-full p-3 rounded-2xl transition-all flex items-center justify-between gap-3 cursor-pointer text-left relative overflow-hidden group border ${
                          isSelected
                            ? 'bg-white border-[#4E458E]/45 text-[#18203B] shadow-md'
                            : 'bg-white/65 hover:bg-white border-[#5C6CA8]/14 text-[#566085]'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#9CC8EC] via-[#C3B4EE] to-[#F7B89B]" />
                        )}

                        <div className="flex items-center gap-3 min-w-0">
                          {result.image ? (
                            <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#5C6CA8]/20 shrink-0 relative">
                              <img
                                src={result.image}
                                alt={result.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/35 to-transparent" />
                            </div>
                          ) : (
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                              isSelected
                                ? 'bg-[#EFEAF9] border-[#C3B4EE]'
                                : 'bg-[#EBF3FC] border-[#5C6CA8]/18'
                            }`}>
                              {result.icon}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h4 className="font-semibold text-xs sm:text-sm text-[#18203B] truncate group-hover:text-[#4E458E] transition-colors">
                                <HighlightMatch text={result.title} query={deferredQuery} />
                              </h4>
                              {result.badge && (
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${result.badgeColor || 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC]'}`}>
                                  {result.badge}
                                </span>
                              )}
                              {result.serviceCategoryLabel && (
                                <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-[#EFEAF9] text-[#4E458E] border border-[#C3B4EE]/60 shrink-0">
                                  {result.serviceCategoryLabel}
                                </span>
                              )}
                            </div>
                            {result.subtitle && (
                              <p className="text-[11px] text-[#566085] line-clamp-1 mt-0.5">
                                <HighlightMatch text={result.subtitle} query={deferredQuery} />
                              </p>
                            )}
                            <div className="flex items-center gap-2 mt-1 text-[10px] text-[#2B5C8F]">
                              <span className="font-medium">{result.categoryLabel}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0 text-[#566085]">
                          {isSelected ? (
                            <div className="flex items-center gap-1 text-[11px] font-semibold text-white bg-gradient-to-r from-[#273668] to-[#4E458E] px-2.5 py-1 rounded-lg">
                              <span>Inspect</span>
                              <CornerDownLeft className="w-3.5 h-3.5" />
                            </div>
                          ) : (
                            <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {filteredResults.length > visibleResults.length && (
                    <div className="p-2.5 text-center text-[11px] text-[#566085] bg-white rounded-xl border border-[#5C6CA8]/18 flex items-center justify-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-[#4E458E]" />
                      <span>Showing top 30 of {filteredResults.length} matching records. Type further to pinpoint.</span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right Column: 3D Interactive Live Inspector */}
            <div className="hidden lg:flex lg:col-span-5 p-4 bg-[#EFEAF9]/55 flex-col justify-between overflow-y-auto relative">
              {activeResult ? (
                <div
                  ref={previewCardRef}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                  style={{
                    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.12s ease-out'
                  }}
                  className="w-full rounded-2xl bg-white border border-[#5C6CA8]/20 p-5 shadow-[0_22px_50px_-20px_rgba(46,62,118,0.28)] relative overflow-hidden flex flex-col justify-between space-y-4 text-[#18203B]"
                >
                  <div
                    ref={specularGlowRef}
                    className="absolute inset-0 pointer-events-none opacity-75 transition-opacity"
                    style={{
                      background: 'radial-gradient(circle at 50% 50%, rgba(195, 180, 238, 0.22) 0%, transparent 65%)'
                    }}
                  />

                  <div className="flex items-center justify-between gap-2 relative z-10">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold uppercase px-2.5 py-1 rounded-md bg-[#EBF3FC] text-[#2B5C8F] border border-[#9CC8EC]">
                        {activeResult.categoryLabel}
                      </span>
                      {activeResult.badge && (
                        <span className={`text-[10px] font-semibold uppercase px-2.5 py-1 rounded-md border ${activeResult.badgeColor || 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]'}`}>
                          {activeResult.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-[#566085] flex items-center gap-1 font-mono">
                      <Sparkles className="w-3 h-3 text-[#B55432]" />
                      3D Preview
                    </span>
                  </div>

                  {/* 1. CLIENT DETAILS */}
                  {activeResult.clientData ? (
                    <div className="space-y-4 relative z-10">
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-[#EBF3FC]/70 border border-[#5C6CA8]/18">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#273668] to-[#4E458E] text-white font-bold text-lg flex items-center justify-center">
                          {activeResult.clientData.name.charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-bold text-[#18203B] truncate font-['Syne']">
                            {activeResult.clientData.name}
                          </h3>
                          {activeResult.clientData.company && (
                            <p className="text-xs text-[#4E458E] flex items-center gap-1">
                              <Building2 className="w-3 h-3" />
                              <span>{activeResult.clientData.company}</span>
                            </p>
                          )}
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] font-mono font-semibold text-[#566085]">
                              {activeResult.clientData.reference}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(activeResult.clientData!.reference, 'Reference Number');
                              }}
                              className="p-1 rounded hover:bg-white text-[#566085] hover:text-[#18203B] transition-colors cursor-pointer"
                              title="Copy Reference"
                            >
                              {copiedRef === activeResult.clientData.reference ? <Sparkles className="w-3 h-3 text-[#4E458E]" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2.5 rounded-xl bg-[#EBF3FC]/60 border border-[#5C6CA8]/15 space-y-0.5">
                          <span className="text-[10px] font-semibold text-[#566085] uppercase tracking-wider block">Event Date</span>
                          <span className="font-semibold text-[#18203B] flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#2B5C8F]" />
                            {activeResult.clientData.date}
                          </span>
                        </div>

                        <div className="p-2.5 rounded-xl bg-[#EFEAF9]/60 border border-[#5C6CA8]/15 space-y-0.5">
                          <span className="text-[10px] font-semibold text-[#566085] uppercase tracking-wider block">Venue Location</span>
                          <span className="font-semibold text-[#18203B] truncate flex items-center gap-1" title={activeResult.clientData.location}>
                            <MapPin className="w-3.5 h-3.5 text-[#B55432] shrink-0" />
                            <span className="truncate">{activeResult.clientData.location}</span>
                          </span>
                        </div>
                      </div>

                      {activeResult.clientData.estimatedTotal !== undefined && (
                        <div className="p-3 rounded-xl bg-[#EBF3FC]/75 border border-[#5C6CA8]/18 space-y-2">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-[#566085]">Total Quote:</span>
                            <span className="text-[#18203B] font-mono">UGX {activeResult.clientData.estimatedTotal.toLocaleString()}</span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] pt-1.5 border-t border-[#5C6CA8]/15">
                            <div>
                              <span className="text-[#566085] block">Paid:</span>
                              <span className="font-semibold text-[#176443] font-mono">
                                UGX {(activeResult.clientData.amountPaid || 0).toLocaleString()}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[#566085] block">Balance Due:</span>
                              <span className="font-semibold text-[#B55432] font-mono">
                                UGX {(activeResult.clientData.balanceDue || 0).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeResult.clientData.notes && (
                        <div className="p-2.5 rounded-xl bg-[#FCE4D8]/50 border border-[#F7B89B]/60 text-xs text-[#566085] space-y-1">
                          <span className="text-[10px] font-semibold text-[#B55432] uppercase block">Ledger Notes / Needs</span>
                          <p className="text-[11px] line-clamp-2 text-[#566085]">{activeResult.clientData.notes}</p>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <a
                          href={`tel:${activeResult.clientData.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="btn-effect-magnetic-outline py-2.5 px-3 font-semibold text-xs flex items-center justify-center gap-1.5"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#2B5C8F]" />
                          <span>Call Client</span>
                        </a>

                        <a
                          href={`https://wa.me/${activeResult.clientData.phone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="btn-effect-peach py-2.5 px-3 font-semibold text-xs flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  ) : activeResult.archiveData ? (
                    <div className="space-y-3 relative z-10">
                      {activeResult.archiveData.image && (
                        <div className="w-full h-36 rounded-xl overflow-hidden border border-[#5C6CA8]/20 relative">
                          <img
                            src={activeResult.archiveData.image}
                            alt={activeResult.archiveData.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/75 via-transparent to-transparent" />
                          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] font-semibold text-white">
                            <span className="bg-white/90 text-[#18203B] px-2 py-0.5 rounded flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#B55432]" />
                              {activeResult.archiveData.location}
                            </span>
                            {activeResult.archiveData.attendees && (
                              <span className="bg-[#FCE4D8] text-[#B55432] px-2 py-0.5 rounded font-bold">
                                {activeResult.archiveData.attendees}
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      <div>
                        <h3 className="text-base font-bold text-[#18203B] font-['Syne'] leading-snug">
                          {activeResult.archiveData.title}
                        </h3>
                        <p className="text-xs text-[#4E458E] font-medium mt-0.5">
                          Archive Timeline: {activeResult.archiveData.date}
                        </p>
                        <p className="text-xs text-[#566085] mt-2 leading-relaxed line-clamp-3">
                          {activeResult.archiveData.description}
                        </p>
                      </div>

                      {activeResult.archiveData.servicesProvided && activeResult.archiveData.servicesProvided.length > 0 && (
                        <div className="space-y-1 pt-2 border-t border-[#5C6CA8]/15">
                          <span className="text-[10px] font-semibold text-[#4E458E] uppercase block">Equipment Rigged &amp; Deployed:</span>
                          <div className="flex flex-wrap gap-1">
                            {activeResult.archiveData.servicesProvided.map((s, idx) => (
                              <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#EBF3FC] text-[#18203B] border border-[#9CC8EC]">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : activeResult.serviceData ? (
                    <div className="space-y-3 relative z-10">
                      {activeResult.serviceData.image && (
                        <div className="w-full h-36 rounded-xl overflow-hidden border border-[#5C6CA8]/20 relative">
                          <img
                            src={activeResult.serviceData.image}
                            alt={activeResult.serviceData.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/75 via-transparent to-transparent" />
                          <div className="absolute bottom-2 left-2 text-xs font-semibold text-white bg-[#18203B]/55 px-2.5 py-0.5 rounded-full">
                            Capacity: {activeResult.serviceData.capacity || 'All Scales'}
                          </div>
                        </div>
                      )}

                      <div>
                        <h3 className="text-base font-bold text-[#18203B] font-['Syne']">
                          {activeResult.serviceData.title}
                        </h3>
                        <p className="text-xs text-[#566085] mt-0.5">
                          {activeResult.serviceData.tagline}
                        </p>

                        {activeResult.serviceData.serviceCategoryLabel && (
                          <div className="mt-2 flex items-center gap-1.5">
                            <span className="text-[10px] text-[#566085]">Category:</span>
                            <button
                              type="button"
                              onClick={() => {
                                if (activeResult.serviceData?.serviceCategory) {
                                  setSelectedServiceCategory(activeResult.serviceData.serviceCategory);
                                  setActiveCategory('service');
                                  setSelectedIndex(0);
                                  showToast('Category Filter Applied', `Showing all services in "${activeResult.serviceData.serviceCategoryLabel}"`, 'info');
                                }
                              }}
                              className="px-2 py-0.5 rounded-md bg-[#EFEAF9] hover:bg-[#EBF3FC] text-[#4E458E] border border-[#C3B4EE] text-[10px] font-medium transition-colors cursor-pointer flex items-center gap-1"
                              title="Filter by this service category"
                            >
                              <Tag className="w-2.5 h-2.5" />
                              <span>{activeResult.serviceData.serviceCategoryLabel}</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {activeResult.serviceData.basePrice && (
                        <div className="p-2.5 rounded-xl bg-[#EBF3FC] border border-[#9CC8EC] flex items-center justify-between text-xs">
                          <span className="text-[#566085]">Starting Rental:</span>
                          <span className="font-bold text-[#2B5C8F] font-mono text-sm">
                            UGX {activeResult.serviceData.basePrice.toLocaleString()} <span className="text-[10px] text-[#566085] font-normal">{activeResult.serviceData.priceUnit}</span>
                          </span>
                        </div>
                      )}
                    </div>
                  ) : activeResult.inventoryData ? (
                    <div className="space-y-3 relative z-10">
                      {activeResult.inventoryData.image && (
                        <div className="w-full h-32 rounded-xl overflow-hidden border border-[#5C6CA8]/20 relative">
                          <img
                            src={activeResult.inventoryData.image}
                            alt={activeResult.inventoryData.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      <div>
                        <h3 className="text-base font-bold text-[#18203B] font-['Syne']">
                          {activeResult.inventoryData.name}
                        </h3>
                        <p className="text-xs text-[#566085] mt-1">
                          {activeResult.inventoryData.specs}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2.5 rounded-xl bg-[#EBF3FC] border border-[#9CC8EC] space-y-0.5">
                          <span className="text-[10px] font-semibold text-[#566085] uppercase block">Available Stock</span>
                          <span className="text-lg font-bold text-[#2B5C8F] font-mono">
                            {activeResult.inventoryData.available} <span className="text-xs font-normal text-[#566085]">{activeResult.inventoryData.unit}</span>
                          </span>
                        </div>

                        <div className="p-2.5 rounded-xl bg-[#EFEAF9] border border-[#C3B4EE] space-y-0.5">
                          <span className="text-[10px] font-semibold text-[#566085] uppercase block">Total Fleet</span>
                          <span className="text-lg font-bold text-[#4E458E] font-mono">
                            {activeResult.inventoryData.total} <span className="text-xs font-normal text-[#566085]">{activeResult.inventoryData.unit}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 relative z-10">
                      <h3 className="text-base font-bold text-[#18203B] font-['Syne']">
                        {activeResult.title}
                      </h3>
                      <p className="text-xs text-[#566085] leading-relaxed">
                        {activeResult.subtitle}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => activeResult.onSelect()}
                    className="tactile-pill-btn w-full py-3 px-4 text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer relative z-10"
                  >
                    <span>Open &amp; View Record</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-6 text-center text-[#566085] space-y-2">
                  <Search className="w-8 h-8 opacity-40 text-[#4E458E]" />
                  <p className="text-xs">Hover or select any record on the left to preview 3D details</p>
                </div>
              )}
            </div>
          </div>

          {/* Footer Shortcuts Navigation Bar */}
          <div className="p-3 sm:px-5 sm:py-3 bg-[#EBF3FC] border-t border-[#5C6CA8]/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#566085]">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-[#5C6CA8]/20 font-mono text-[10px] text-[#4E458E]">↑</kbd>
                <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-[#5C6CA8]/20 font-mono text-[10px] text-[#4E458E]">↓</kbd>
                <span>navigate</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-[#5C6CA8]/20 font-mono text-[10px] text-[#4E458E]">↵</kbd>
                <span>open record</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-[#5C6CA8]/20 font-mono text-[10px] text-[#4E458E]">ESC</kbd>
                <span>dismiss</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#566085]">Uganda Logistics Hotline:</span>
              <a href={`tel:${COMPANY_CONTACT_INFO.primaryPhone}`} className="text-[#4E458E] font-mono font-semibold hover:underline">
                {COMPANY_CONTACT_INFO.phoneDisplay}
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
