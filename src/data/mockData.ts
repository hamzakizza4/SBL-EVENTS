import {
  Service,
  CalendarEvent,
  Testimonial,
  GalleryItem,
  InventoryItem,
  TeamMember,
  CallbackRequest,
  VideoReel,
  TikTokSectionConfig,
  EventCategoryItem,
  ActivityLog,
  AdminUser,
} from '../types';
import { APP_ENV } from '../config/env';
import { hashPassword } from '../utils/passwordHash';
import kwanjulaRoyalStageImg from '../assets/images/kwanjula_royal_stage_1787463864885.jpg';
import sblMegaTentImg from '../assets/images/sbl_mega_tent_1787463878262.jpg';
import sblLedScreenImg from '../assets/images/sbl_led_screen_1787463891580.jpg';
import sblBridalDecorImg from '../assets/images/sbl_bridal_decor_1787463904784.jpg';
import eventsCalendarBannerImg from '../assets/images/events_calendar_banner_1788000976771.jpg';
import sblHallStageStockImg from '../assets/images/sbl_hall_stage_stock_1788000989414.jpg';
import sblAboutGardenLightsImg from '../assets/images/sbl_about_garden_lights_1788001002948.jpg';
import sblStageBlueTrussImg from '../assets/images/sbl_stage_blue_truss_1788001016044.jpg';
import sblBusinessCardImg from '../assets/images/sbl_business_card_1788001035817.jpg';
import bookingBannerBgImg from '../assets/images/booking_banner_bg_1788001658523.jpg';
import testimonialsBannerBgImg from '../assets/images/testimonials_banner_bg_1788001678245.jpg';
import galleryShowcaseBannerBgImg from '../assets/images/gallery_showcase_banner_bg_1788001694409.jpg';
import sblWeddingCoupleLogoImg from '../assets/images/sbl_wedding_couple_logo_1788335701538.jpg';

const weddingVipGlassLoungeImg = sblBridalDecorImg;
const intelligentLightingShowcaseImg = sblAboutGardenLightsImg;

export {
  kwanjulaRoyalStageImg,
  sblMegaTentImg,
  sblLedScreenImg,
  sblBridalDecorImg,
  eventsCalendarBannerImg,
  sblHallStageStockImg,
  sblAboutGardenLightsImg,
  sblStageBlueTrussImg,
  sblBusinessCardImg,
  bookingBannerBgImg,
  testimonialsBannerBgImg,
  galleryShowcaseBannerBgImg,
  weddingVipGlassLoungeImg,
  intelligentLightingShowcaseImg,
  sblWeddingCoupleLogoImg,
};

// Known legacy sample/demo document IDs cleaned up once when upgrading to a clean owner-filled site
export const LEGACY_DEMO_DOC_IDS = {
  services: [
    'mega-tents',
    'stage-construction',
    'intelligent-lighting',
    'led-screens',
    'mobile-disco-sound',
    'professional-mc',
    'luxury-decoration',
    'event-planning',
    'mobile-toilets',
    'tent-lending-b2b',
  ],
  calendar_events: ['evt-1', 'evt-2', 'evt-3', 'evt-4', 'evt-5', 'evt-6'],
  testimonials: ['test-1', 'test-2', 'test-3', 'test-4', 'test-5', 'test-6'],
  callback_requests: ['cb-1', 'cb-2', 'cb-3'],
  bookings: ['bkg-101', 'bkg-102', 'bkg-103', 'bkg-104', 'bkg-105'],
  gallery_items: ['gal-real-1', 'gal-real-2', 'gal-real-3', 'gal-real-4', 'gal-real-5', 'gal-real-6'],
  video_reels: ['reel-1', 'reel-2', 'reel-3', 'reel-4'],
  inventory: ['inv-1', 'inv-2', 'inv-3', 'inv-4', 'inv-5', 'inv-6', 'inv-7', 'inv-8', 'inv-9', 'inv-10'],
  event_categories: ['cat-weddings', 'cat-corporate', 'cat-concerts', 'cat-cultural', 'cat-parties', 'cat-b2b'],
  activity_logs: ['log-bkg-1', 'log-usr-1', 'log-bkg-2', 'log-set-1', 'log-bkg-3', 'log-usr-2', 'log-set-2', 'log-set-3'],
  subAdminIds: ['admin-sub-1001', 'admin-sub-1002', 'admin-sub-1003', 'admin-sub-1004'],
} as const;

// Clean empty initial collections — ready for the site owner to add real records via the Admin Portal
export const INITIAL_SERVICES: Service[] = [];
export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [];
export const INITIAL_TESTIMONIALS: Testimonial[] = [];
export const INITIAL_CALLBACK_REQUESTS: CallbackRequest[] = [];
export const INITIAL_BOOKINGS: any[] = [];
export const GALLERY_ITEMS: GalleryItem[] = [];
export const VIDEO_REELS: VideoReel[] = [];
export const INVENTORY_ITEMS: InventoryItem[] = [];
export const TEAM_MEMBERS: TeamMember[] = [];
export const INITIAL_EVENT_CATEGORIES: EventCategoryItem[] = [];
export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [];

export const DEFAULT_TIKTOK_SECTION_CONFIG: TikTokSectionConfig = {
  badge: 'Official Showcase',
  title: 'Experience SBL Live Deployments',
  description: 'Watch live event productions, marquee installations, LED screen setups, and stage designs posted directly by the SBL Events team.',
  tiktokUrl: APP_ENV.tiktokUrl,
  tiktokHandle: '@sblofficial92',
  hotline: '0752420911',
};

// Single Major Admin owner account for signing into the portal and managing all site content
export const INITIAL_ADMIN_USERS: AdminUser[] = [
  {
    id: 'admin-major-1000',
    userId: 'sbl 1000',
    name: 'Major Admin',
    email: APP_ENV.contactEmail,
    phone: APP_ENV.contactPhone,
    password: hashPassword('123'),
    role: 'major_admin',
    roleTitle: 'Major Admin (Owner)',
    isMajorAdmin: true,
    active: true,
    permissions: {
      canManageBookings: true,
      canManageSubAdmins: true,
      canManageCalendar: true,
      canManageInventory: true,
      canManageTestimonials: true,
      canManageFinances: true,
      canManageSettings: true,
    },
    createdAt: new Date().toISOString().split('T')[0],
  },
];

export const COMPANY_CONTACT_INFO = {
  name: `${APP_ENV.appName} Production & Rental Co.`,
  appName: APP_ENV.appName,
  siteUrl: APP_ENV.siteUrl,
  motto: 'We Design Your Dream',
  tagline: 'We Design Your Dream — Mega Marquees, Stage Rigging, Intelligent Lighting & Sound',
  phone: APP_ENV.contactPhone,
  primaryPhone: APP_ENV.contactPhone,
  phoneDisplay: '0752.420911',
  phoneAlt: '+256 752 420 911',
  whatsapp: APP_ENV.whatsappNumber,
  whatsappDisplay: '0752 420 911',
  whatsappUrl: `https://wa.me/${APP_ENV.whatsappNumber}?text=Hello%20SBL%20Events%20Uganda,%20I%20would%20like%20to%20inquire%20about%20your%20Mega%20Tent,%20Stage,%20LED%20Screens%20and%20Sound%20services`,
  tiktok: '@sblofficial92',
  tiktokUrl: APP_ENV.tiktokUrl,
  email: APP_ENV.contactEmail,
  bookingsEmail: APP_ENV.contactEmail,
  b2bEmail: APP_ENV.contactEmail,
  address: 'SBL Central Production Hub, Lwengo & Masaka, Uganda (Serving Central, Western & Nationwide Uganda)',
  district: 'Masaka & Lwengo, Uganda',
  hours: 'Monday – Saturday: 7:30 AM – 8:00 PM | 24/7 Event Technical Dispatch',
  emergencyLine: '0752.420911 (24/7 Dispatch Hotline)',
};

export const AVAILABLE_ADDONS = [
  { id: 'gen-100', name: '100kVA Silent Diesel Generator (Fuel & Operator included)', price: 1200000, unit: 'per day' },
  { id: 'gen-50', name: '50kVA Backup Generator (Fuel & Operator)', price: 800000, unit: 'per day' },
  { id: 'toilet-2bay', name: 'VIP 2-Bay Luxury Mobile Restroom with Attendant', price: 1200000, unit: 'per day' },
  { id: 'toilet-4bay', name: 'Executive 4-Bay Luxury Restroom Trailer with Attendant', price: 1600000, unit: 'per day' },
  { id: 'dry-ice', name: 'Dancing on Clouds (Heavy Low-Fog Effect for 1st Dance)', price: 550000, unit: 'per session' },
  { id: 'sparkular', name: 'Indoor Cold Spark Fireworks (4 Firing Heads)', price: 750000, unit: 'per setup' },
  { id: 'red-carpet', name: 'VIP Red Carpet Walkway with Stanchions & Velvet Ropes', price: 450000, unit: 'per event' },
  { id: 'led-dancefloor', name: '3D Infinity Mirror / LED Interactive Dancefloor (5m x 5m)', price: 1500000, unit: 'per night' },
  { id: 'rigging-crew', name: 'Dedicated On-Site SBL Rigging & Technical Standby Crew', price: 900000, unit: 'per day' },
];

export interface CountdownCampaign {
  id: string;
  badge: string;
  badgeType: 'promo' | 'showcase' | 'festival';
  title: string;
  subtitle: string;
  targetDate: string;
  discountLabel?: string;
  discountValue?: string;
  slotsLeft?: number;
  highlightText: string;
  perks: string[];
  ctaText: string;
  actionType: 'book' | 'calendar' | 'whatsapp';
}

export const COUNTDOWN_CAMPAIGNS: CountdownCampaign[] = [];
