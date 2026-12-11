import {
  sblMegaTentImg,
  kwanjulaRoyalStageImg,
  sblLedScreenImg,
  sblBridalDecorImg,
  eventsCalendarBannerImg,
  sblHallStageStockImg,
  sblAboutGardenLightsImg,
  sblStageBlueTrussImg,
  bookingBannerBgImg,
  galleryShowcaseBannerBgImg,
} from './mockData';

export interface ImagePreset {
  id: string;
  title: string;
  category: string;
  url: string;
}

export const CURATED_SERVICE_IMAGE_PRESETS: ImagePreset[] = [
  {
    id: 'tent-clear',
    title: 'Luxury Clear-Span Tent',
    category: 'tents',
    url: sblMegaTentImg,
  },
  {
    id: 'tent-alpine',
    title: 'High-Peak Alpine Marquee',
    category: 'tents',
    url: eventsCalendarBannerImg,
  },
  {
    id: 'sound-concert',
    title: 'Line Array Audio Rig',
    category: 'sound-mc',
    url: sblStageBlueTrussImg,
  },
  {
    id: 'sound-dj',
    title: 'Live DJ & Acoustic Deck',
    category: 'sound-mc',
    url: sblHallStageStockImg,
  },
  {
    id: 'lighting-moving-heads',
    title: 'Beam & Moving Heads Stage',
    category: 'lighting',
    url: galleryShowcaseBannerBgImg,
  },
  {
    id: 'lighting-ambient',
    title: 'Warm Ambient Fairy Lighting',
    category: 'lighting',
    url: sblAboutGardenLightsImg,
  },
  {
    id: 'screens-led-wall',
    title: 'P2.6 Ultra-HD LED Wall',
    category: 'screens',
    url: sblLedScreenImg,
  },
  {
    id: 'production-stage',
    title: 'Royal Stage & Truss Arch',
    category: 'production',
    url: kwanjulaRoyalStageImg,
  },
  {
    id: 'restroom-luxury',
    title: 'VIP Garden Suite Setup',
    category: 'restrooms',
    url: sblBridalDecorImg,
  },
  {
    id: 'b2b-warehouse',
    title: 'Wholesale Truss & Equipment',
    category: 'b2b-lending',
    url: bookingBannerBgImg,
  },
];

export const QUICK_FEATURE_SUGGESTIONS = [
  'Professional Rigging Crew Included',
  'Dual Generator Backup Interlink',
  'Certified Audio Engineer on Site',
  'Free Delivery within Kampala & Entebbe',
  'Rainproof, Fire-Retardant Fabric',
  'High-Definition Live Camera Feed Integration',
  'VIP Restroom Sanitizer & Attendant',
  'Wireless UHF Microphone System (4 Channels)',
  'Heavy-Duty Wind Bracing (Up to 90 km/h)',
  'Emergency 24/7 Technician Standby',
  'Custom Mood Lighting & Dimmer Control',
  'Staging Carpet & Skirting Included',
];

export const QUICK_PRICE_PRESETS = [
  { label: '1.5M', value: 1500000 },
  { label: '2.5M', value: 2500000 },
  { label: '3.5M', value: 3500000 },
  { label: '5.0M', value: 5000000 },
  { label: '7.5M', value: 7500000 },
  { label: '12M', value: 12000000 },
];

export const QUICK_CAPACITY_PRESETS = [
  '100 - 300 Guests',
  '300 - 800 Guests',
  '500 - 1,500 Guests',
  '1,500 - 3,000 Guests',
  '3,000+ Stadium Scale',
];

export const QUICK_PRICE_UNITS = [
  'per event',
  'per day',
  'per weekend',
  'per 3 days',
  'per meter',
];

export const QUICK_UGANDAN_LOCATIONS = [
  'Kampala (Serena / Kololo)',
  'Entebbe Botanical / Lake Shore',
  'Masaka Golf Course Arena',
  'Jinja Nile Resort / Speke',
  'Mbarara City Venue',
  'Mukono / Seeta Resort',
  'Lwengo Country Venue',
  'Gulu Regional Stadium',
];

export const QUICK_EQUIPMENT_SUGGESTIONS = [
  'Clear-Span Mega Tent',
  'Line Array Sound System',
  'P2.6 Curved LED Wall',
  'Beam & Wash Moving Heads',
  'Luxury VIP Mobile Restrooms',
  'Aluminium Staging & Truss',
  'Dual Silent Generators',
  'Fairy Lights & Ambient Drape',
];
