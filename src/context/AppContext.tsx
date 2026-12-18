import React, { createContext, useContext, useState, useEffect, useCallback , useRef} from 'react';
import { 
  Page, 
  Service, 
  Booking, 
  CalendarEvent, 
  Testimonial, 
  InventoryItem, 
  GalleryItem,
  ToastMessage, 
  BookingStatus, 
  AdminUser,
  CallbackRequest,
  BookingPrefill,
  EventCategoryItem,
  SiteAnnouncement,
  AdminBookingAlert,
  AdminLiveAlert,
  AdminAlertCategory,
  ActivityLog,
  ActivityLogCategory,
  CardEditorType,
  CardEditorItem
} from '../types';
import { playAdminBookingChime } from '../utils/audioAlert';
import { EmailConfirmationData } from '../components/EmailConfirmationModal';
import { 
  INITIAL_SERVICES, 
  INITIAL_BOOKINGS, 
  INITIAL_CALENDAR_EVENTS, 
  INITIAL_TESTIMONIALS, 
  INVENTORY_ITEMS, 
  GALLERY_ITEMS,
  INITIAL_ADMIN_USERS,
  INITIAL_CALLBACK_REQUESTS,
  INITIAL_EVENT_CATEGORIES,
  INITIAL_ACTIVITY_LOGS,
  LEGACY_DEMO_DOC_IDS
} from '../data/mockData';
import { APP_ENV } from '../config/env';
import { checkDateRangeBlocked, isPastDate } from '../utils/bookingDateUtils';
import {
  hashPassword,
  verifyPassword,
  isPasswordHashed,
  sanitizeAdminForSession,
} from '../utils/passwordHash';
import { 
  checkBookingRateLimit, 
  recordBookingSubmission, 
  checkCallbackRateLimit, 
  recordCallbackSubmission, 
  isDuplicatePayload 
} from '../utils/security';
import {
  syncSaveActivityLog as saveActivityLogToStore,
  syncDeleteActivityLog as deleteActivityLogFromStore,
  syncClearAllActivityLogs as clearAllActivityLogsFromStore,
  syncSaveCalendarEvent as saveCalendarEventToStore,
  syncDeleteCalendarEvent as deleteCalendarEventFromStore,
  syncSaveBooking as saveBookingToStore,
  syncUpdateBooking as updateBookingInStore,
  syncDeleteBooking as deleteBookingFromStore,
  syncBulkDeleteBookings as bulkDeleteBookingsFromStore,
  syncSaveEventCategory as saveEventCategoryToStore,
  syncDeleteEventCategory as deleteEventCategoryFromStore,
  syncSaveCallbackRequest as saveCallbackRequestToStore,
  syncUpdateCallbackRequest as updateCallbackRequestInStore,
  syncDeleteCallbackRequest as deleteCallbackRequestFromStore,
  syncSaveTestimonial as saveTestimonialToStore,
  syncDeleteTestimonial as deleteTestimonialFromStore,
  syncSaveInventoryItem as saveInventoryItemToStore,
  syncDeleteInventoryItem as deleteInventoryItemFromStore,
  syncSaveSiteSettings as saveSiteSettingsToStore,
  subscribeToLocalStore,
  STORAGE_KEYS,
  setLocalItem,
  clearWorkspaceLocalCache,
  subscribeToCalendarEvents,
  subscribeToBookings,
  subscribeToServices,
  subscribeToGallery,
  subscribeToCategories,
  subscribeToCallbacks,
  subscribeToTestimonials,
  subscribeToInventory,
  subscribeToSiteSettings,
  subscribeToActivityLogs,
  runOneTimeLegacyCleanup,
  wipeAllWorkspaceDataFromFirestore
} from '../services/unifiedSync';
import {
  subscribeToAdminCredentials,
  saveAdminCredentialsToFirestore,
} from '../services/firestoreSync';
import { seedInitialDataIfEmpty, isWorkspaceCleanSlateActive } from '../services/localStorageSync';
import { useAdminContentSync, ContentSyncStatus } from './AdminContentSyncContext';

interface AppContextType {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  services: Service[];

  bookings: Booking[];
  calendarEvents: CalendarEvent[];
  testimonials: Testimonial[];
  inventory: InventoryItem[];
  galleryItems: GalleryItem[];
  callbackRequests: CallbackRequest[];
  
  // Buffer days configuration (Default: 2 days before event unavailable for setup/rigging)
  bufferDaysBefore: number;
  bufferDaysAfter: number;
  setBufferDaysBefore: (days: number) => void;
  setBufferDaysAfter: (days: number) => void;
  
  // Admin & Sub-Admins Authentication
  adminUsers: AdminUser[];
  currentAdminUser: AdminUser | null;
  isAdminLoggedIn: boolean;
  verifyAdminCredentials: (userIdOrPin: string, passwordInput?: string) => { success: boolean; user?: AdminUser; message?: string };
  completeAdminOtpLogin: (userId: string) => boolean;
  loginAdmin: (userIdOrPin: string, passwordInput?: string) => boolean;
  logoutAdmin: () => void;
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
    targetUserId?: string
  ) => { success: boolean; message: string };
  addAdminUser: (user: Omit<AdminUser, 'id' | 'createdAt'>) => void;
  updateAdminUser: (id: string, updates: Partial<AdminUser>) => void;
  deleteAdminUser: (id: string) => void;
  toggleAdminUserStatus: (id: string) => void;

  // Booking actions
  addBooking: (bookingData: Omit<Booking, 'id' | 'referenceNumber' | 'createdAt' | 'status'>) => Booking | null;
  updateBooking: (id: string, updates: Partial<Booking>) => void;
  updateBookingStatus: (id: string, status: BookingStatus, notes?: string) => void;
  updateBookingPayment: (
    id: string, 
    paymentUpdates: { 
      amountPaid?: number; 
      balanceDue?: number; 
      paymentStatus?: 'unpaid' | 'deposit_paid' | 'fully_paid' | 'overdue'; 
      paymentDueDate?: string; 
      notes?: string;
      lastReminderSentAt?: string;
    }
  ) => void;
  sendPaymentReminderEmail: (bookingId: string, customMessage?: string) => void;
  bulkSendPaymentReminders: (bookingIds: string[], customMessage?: string) => { sentCount: number; totalBalance: number };
  deleteBooking: (id: string) => void;
  bulkDeleteBookings: (bookingIds: string[]) => void;
  bulkUpdateBookingStatus: (bookingIds: string[], status: BookingStatus) => void;
  
  // Callback actions
  addCallbackRequest: (req: Omit<CallbackRequest, 'id' | 'createdAt' | 'status'>) => CallbackRequest;
  updateCallbackStatus: (id: string, status: 'pending' | 'called' | 'converted' | 'dismissed') => void;
  deleteCallbackRequest: (id: string) => void;
  
  // Calendar actions
  addCalendarEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateCalendarEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteCalendarEvent: (id: string) => void;
  
  // Testimonial actions
  addTestimonial: (test: Omit<Testimonial, 'id' | 'date' | 'approved' | 'verified'>) => void;
  addAdminTestimonial: (test: Omit<Testimonial, 'id' | 'date'>) => Testimonial;
  updateTestimonial: (id: string, updates: Partial<Testimonial>) => void;
  approveTestimonial: (id: string) => void;
  deleteTestimonial: (id: string) => void;
  
  // Inventory actions
  updateInventoryQuantity: (id: string, total: number, available: number, dailyRate?: number) => void;
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => InventoryItem;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;

  // Event Categories & Catalog Management (Created & Managed in Admin)
  eventCategories: EventCategoryItem[];
  addEventCategory: (category: Omit<EventCategoryItem, 'id' | 'createdAt'>) => EventCategoryItem;
  updateEventCategory: (id: string, updates: Partial<EventCategoryItem>) => void;
  deleteEventCategory: (id: string) => void;
  toggleEventCategoryStatus: (id: string) => void;
  reorderEventCategories: (categories: EventCategoryItem[]) => void;
  resetEventCategoriesToDefault: () => void;

  // Events Done & Gallery Management actions (Posted by Admin)
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => GalleryItem;
  updateGalleryItem: (id: string, updates: Partial<GalleryItem>) => void;
  deleteGalleryItem: (id: string) => void;
  resetGalleryToDefault: () => void;
  
  // Services & Media Management actions (Pictures and Videos)
  addService: (service: Omit<Service, 'id'>) => Service;
  updateService: (id: string, updates: Partial<Service>) => void;
  deleteService: (id: string) => void;
  addServiceImage: (serviceId: string, imageUrl: string) => void;
  removeServiceImage: (serviceId: string, imageIndex: number) => void;
  setServiceCoverImage: (serviceId: string, imageUrl: string) => void;
  addServiceVideo: (serviceId: string, video: { title: string; url: string; platform?: 'tiktok' | 'youtube' | 'mp4' | 'other' }) => void;
  removeServiceVideo: (serviceId: string, videoId: string) => void;
  resetServicesToDefault: () => void;
  
  // Quick booking drawer helper
  isBookingModalOpen: boolean;
  openBookingModal: (prefill?: BookingPrefill) => void;
  closeBookingModal: () => void;
  bookingPrefill: BookingPrefill | null;

  // Splash Screen
  isSplashScreenOpen: boolean;
  openSplashScreen: () => void;
  closeSplashScreen: () => void;

  // Site-Wide Live Announcement / Promotion Banner (Admin Controlled)
  announcement: SiteAnnouncement;
  updateAnnouncement: (updates: Partial<SiteAnnouncement>) => void;
  clearAnnouncement: () => void;
  resetAnnouncementToDefault: () => void;

  // Global Command Palette & Search
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;

  // Keyboard Shortcuts Guide Modal
  isShortcutsOpen: boolean;
  openShortcuts: () => void;
  closeShortcuts: () => void;
  toggleShortcuts: () => void;
  
  // Email Confirmation Mock Trigger
  isEmailModalOpen: boolean;
  activeEmailConfirmation: EmailConfirmationData | null;
  openEmailModal: (data: EmailConfirmationData) => void;
  closeEmailModal: () => void;
  triggerMockEmailConfirmation: (
    booking: Booking | { referenceNumber: string; clientName: string; email?: string; phone: string; eventType: string; eventDate: string; location: string; durationDays?: number; guestCount?: number; selectedServices?: string[]; customRequests?: string },
    customEmail?: string
  ) => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (
    title: string, 
    message: string, 
    type?: 'success' | 'info' | 'warning' | 'error',
    referenceNumber?: string,
    actionLabel?: string,
    onAction?: () => void
  ) => void;
  removeToast: (id: string) => void;

  // Admin Card Quick Editor Modal
  cardEditorItem: CardEditorItem | null;
  openCardEditor: (type: CardEditorType, data: any) => void;
  closeCardEditor: () => void;

  // Booking loading state & Firestore Perceived Performance
  isBookingsLoading: boolean;
  fastSync: () => Promise<void>;
  simulateFirestoreFetch: () => Promise<void>;

  // Admin Quick Booking Toast Alert System
  adminBookingAlerts: AdminLiveAlert[];
  triggerAdminLiveNotification: (alert: {
    category: AdminAlertCategory;
    title: string;
    message: string;
    priority?: 'normal' | 'high' | 'urgent';
    booking?: Booking;
    callback?: CallbackRequest;
    testimonial?: Testimonial;
    actionType?: 'review_booking' | 'confirm_booking' | 'view_callbacks' | 'call_client' | 'view_reviews' | 'approve_review' | 'view_logs' | 'dismiss';
    metadata?: Record<string, any>;
    source?: 'quick_booking' | 'firestore_live' | 'manual' | 'client_action';
  }) => void;
  activityLogs: ActivityLog[];
  isActivityLogsLoading: boolean;
  refreshActivityLogs: () => Promise<void>;
  logActivity: (category: ActivityLogCategory, action: string, title: string, description: string, metadata?: Record<string, any>) => Promise<void>;
  deleteActivityLog: (id: string) => Promise<void>;
  clearAllActivityLogs: () => Promise<void>;
  dismissAdminAlert: (alertId: string) => void;
  clearAllAdminAlerts: () => void;
  triggerQuickBookingAlert: (booking: Booking, source?: 'quick_booking' | 'firestore_live' | 'manual') => void;

  // Real-Time Cloud Firestore Content Synchronization Telemetry
  syncStatus: ContentSyncStatus;
  isSyncing: boolean;
  lastSyncedAt: Date | null;
  syncError: string | null;
  isCloudConnected: boolean;
  pendingSyncCount: number;
  forceRefreshFromCloud: () => Promise<void>;
  retryPendingSync: () => Promise<void>;
  wipeAllWorkspaceData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEYS = {
  SERVICES: 'sbl_events_services_v3',
  BOOKINGS: 'sbl_events_bookings_v2',
  CALENDAR: 'sbl_events_calendar_v2',
  TESTIMONIALS: 'sbl_events_testimonials_v2',
  INVENTORY: 'sbl_events_inventory_v2',
  GALLERY: 'sbl_events_gallery_v2',
  ADMIN_AUTH: 'sbl_events_admin_auth_v2',
  ADMIN_USERS: 'sbl_events_admin_users_v2',
  ACTIVE_USER: 'sbl_events_active_user_v2',
  CALLBACKS: 'sbl_events_callbacks_v2',
  BUFFER_BEFORE: 'sbl_events_buffer_before_v1',
  BUFFER_AFTER: 'sbl_events_buffer_after_v1',
  CATEGORIES: 'sbl_events_categories_v1',
  ANNOUNCEMENT: 'sbl_events_announcement_v1',
  ACTIVITY_LOGS: 'sbl_events_activity_logs_v1',
};

const INITIAL_ANNOUNCEMENT: SiteAnnouncement = {
  enabled: false,
  badge: 'SBL EVENTS',
  message: '',
  actionText: 'Get Quote',
  actionType: 'booking',
  urgent: false,
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPageState] = useState<Page>('home');
  const setCurrentPage = useCallback((page: Page) => {
    setCurrentPageState(page);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('sbl:scroll-reset'));
    }
  }, []);
  // Global Content Synchronization Hook (Immediate Firestore Persistence & Portability)
  const contentSync = useAdminContentSync();
  const services = contentSync.services;

  // Admin Users / Employees List (strip legacy demo sub-admins while keeping owner credentials)
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.ADMIN_USERS);
      if (saved) {
        const parsed = JSON.parse(saved) as AdminUser[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const legacySubSet = new Set<string>(LEGACY_DEMO_DOC_IDS.subAdminIds);
          const cleaned = parsed
            .filter((u) => !legacySubSet.has(u.id))
            .map((u) => ({
              ...u,
              email:
                u.email === 'najibshafiq@sblevents.com' ||
                u.email === 'hamzakizza4@gmail.com' ||
                u.id === 'admin-major-1000'
                  ? APP_ENV.contactEmail
                  : u.email,
              name: u.id === 'admin-major-1000' && u.name.includes('SBL General Director') ? 'Major Admin' : u.name,
              password: u.password && !isPasswordHashed(u.password) ? hashPassword(u.password) : (u.password || hashPassword('123')),
            }));
          if (cleaned.length > 0) return cleaned;
        }
      }
      return INITIAL_ADMIN_USERS;
    } catch {
      return INITIAL_ADMIN_USERS;
    }
  });

  // Currently Logged In Admin / Sub-admin (password always stripped in session state)
  const [currentAdminUser, setCurrentAdminUser] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.ACTIVE_USER);
      if (saved) {
        return sanitizeAdminForSession(JSON.parse(saved));
      }
      const isAuth = localStorage.getItem(LOCAL_STORAGE_KEYS.ADMIN_AUTH) === 'true';
      if (isAuth) {
        return sanitizeAdminForSession(INITIAL_ADMIN_USERS[0]);
      }
      return null;
    } catch {
      return null;
    }
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_KEYS.ADMIN_AUTH) === 'true';
    } catch {
      return false;
    }
  });

  // Bookings with localStorage
  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.BOOKINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return isWorkspaceCleanSlateActive() ? [] : (INITIAL_BOOKINGS as Booking[]);
    } catch {
      return isWorkspaceCleanSlateActive() ? [] : (INITIAL_BOOKINGS as Booking[]);
    }
  });

  // Immediate high-speed store state (no endless skeleton blocking)
  const [isBookingsLoading, setIsBookingsLoading] = useState<boolean>(false);

  // Dedicated Admin Quick Booking Toast Alert System state
  const [adminBookingAlerts, setAdminBookingAlerts] = useState<AdminLiveAlert[]>([]);

  // Activity Logs with localStorage and Cloud Firestore sync
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.ACTIVITY_LOGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return isWorkspaceCleanSlateActive() ? [] : INITIAL_ACTIVITY_LOGS;
    } catch {
      return isWorkspaceCleanSlateActive() ? [] : INITIAL_ACTIVITY_LOGS;
    }
  });
  const [isActivityLogsLoading, setIsActivityLogsLoading] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.ACTIVITY_LOGS, JSON.stringify(activityLogs));
    } catch {
      // ignore
    }
  }, [activityLogs]);

  // Calendar events with localStorage
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CALENDAR);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return isWorkspaceCleanSlateActive() ? [] : INITIAL_CALENDAR_EVENTS;
    } catch {
      return isWorkspaceCleanSlateActive() ? [] : INITIAL_CALENDAR_EVENTS;
    }
  });

  // Testimonials with localStorage
  const [testimonials, setTestimonials] = useState<Testimonial[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.TESTIMONIALS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return isWorkspaceCleanSlateActive() ? [] : INITIAL_TESTIMONIALS;
    } catch {
      return isWorkspaceCleanSlateActive() ? [] : INITIAL_TESTIMONIALS;
    }
  });

  // Inventory with localStorage
  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.INVENTORY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return isWorkspaceCleanSlateActive() ? [] : INVENTORY_ITEMS;
    } catch {
      return isWorkspaceCleanSlateActive() ? [] : INVENTORY_ITEMS;
    }
  });

  // Events Done & Gallery from ContentSync (Immediate Firestore persistence)
  const galleryItems = contentSync.galleryItems;

  // Callbacks with localStorage
  const [callbackRequests, setCallbackRequests] = useState<CallbackRequest[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CALLBACKS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return isWorkspaceCleanSlateActive() ? [] : INITIAL_CALLBACK_REQUESTS;
    } catch {
      return isWorkspaceCleanSlateActive() ? [] : INITIAL_CALLBACK_REQUESTS;
    }
  });

  // Event Categories with localStorage (Admin Managed)
  const [eventCategories, setEventCategories] = useState<EventCategoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CATEGORIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return isWorkspaceCleanSlateActive() ? [] : INITIAL_EVENT_CATEGORIES;
    } catch {
      return isWorkspaceCleanSlateActive() ? [] : INITIAL_EVENT_CATEGORIES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.CATEGORIES, JSON.stringify(eventCategories));
    } catch {
      // ignore
    }
  }, [eventCategories]);

  // Booking Modal drawer
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);

  // Site-Wide Announcement / Promotion Banner (Admin Controlled)
  const [announcement, setAnnouncement] = useState<SiteAnnouncement>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.ANNOUNCEMENT);
      return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENT;
    } catch {
      return INITIAL_ANNOUNCEMENT;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.ANNOUNCEMENT, JSON.stringify(announcement));
    } catch {
      // ignore
    }
  }, [announcement]);

  const isAdminLoggedInRef = useRef(isAdminLoggedIn);
  useEffect(() => {
    isAdminLoggedInRef.current = isAdminLoggedIn;
  }, [isAdminLoggedIn]);

  // Live entity refs & local write timestamp guard for concurrent-safe Firestore persistence
  const bookingsRef = useRef<Booking[]>(bookings);
  const calendarEventsRef = useRef<CalendarEvent[]>(calendarEvents);
  const testimonialsRef = useRef<Testimonial[]>(testimonials);
  const inventoryRef = useRef<InventoryItem[]>(inventory);
  const eventCategoriesRef = useRef<EventCategoryItem[]>(eventCategories);
  const announcementRef = useRef<SiteAnnouncement>(announcement);
  const callbackRequestsRef = useRef<CallbackRequest[]>(callbackRequests);
  const lastAppWriteAtRef = useRef<number>(0);
  const lastRemoteToastMapRef = useRef<Record<string, number>>({});

  type PendingAppSyncOp =
    | { kind: 'delete_booking'; id: string }
    | { kind: 'bulk_delete_bookings'; ids: string[] }
    | { kind: 'delete_calendar_event'; id: string }
    | { kind: 'delete_testimonial'; id: string }
    | { kind: 'delete_inventory'; id: string }
    | { kind: 'delete_category'; id: string }
    | { kind: 'delete_callback'; id: string }
    | { kind: 'delete_activity_log'; id: string }
    | { kind: 'clear_activity_logs'; ids: string[] }
    | { kind: 'save_site_settings'; settings: { bufferDaysBefore?: number; bufferDaysAfter?: number; announcement?: SiteAnnouncement } }
    | { kind: 'save_admin_users'; users: AdminUser[] };

  const APP_SYNC_QUEUE_KEY = 'sbl_pending_app_sync_v1';

  const enqueueAppSync = useCallback((op: PendingAppSyncOp) => {
    try {
      const raw = localStorage.getItem(APP_SYNC_QUEUE_KEY);
      const current: PendingAppSyncOp[] = raw ? JSON.parse(raw) : [];
      current.push(op);
      localStorage.setItem(APP_SYNC_QUEUE_KEY, JSON.stringify(current.slice(-100)));
    } catch {
      // ignore
    }
  }, []);

  const flushPendingAppSync = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    try {
      const raw = localStorage.getItem(APP_SYNC_QUEUE_KEY);
      if (!raw) return;
      const queue: PendingAppSyncOp[] = JSON.parse(raw);
      if (!Array.isArray(queue) || queue.length === 0) return;

      const remaining: PendingAppSyncOp[] = [];
      for (const op of queue) {
        try {
          if (op.kind === 'delete_booking') await deleteBookingFromStore(op.id);
          else if (op.kind === 'bulk_delete_bookings') await bulkDeleteBookingsFromStore(op.ids);
          else if (op.kind === 'delete_calendar_event') await deleteCalendarEventFromStore(op.id);
          else if (op.kind === 'delete_testimonial') await deleteTestimonialFromStore(op.id);
          else if (op.kind === 'delete_inventory') await deleteInventoryItemFromStore(op.id);
          else if (op.kind === 'delete_category') await deleteEventCategoryFromStore(op.id);
          else if (op.kind === 'delete_callback') await deleteCallbackRequestFromStore(op.id);
          else if (op.kind === 'delete_activity_log') await deleteActivityLogFromStore(op.id);
          else if (op.kind === 'clear_activity_logs') await clearAllActivityLogsFromStore(op.ids);
          else if (op.kind === 'save_site_settings') await saveSiteSettingsToStore(op.settings);
          else if (op.kind === 'save_admin_users') await saveAdminCredentialsToFirestore(op.users);
        } catch {
          remaining.push(op);
        }
      }
      if (remaining.length === 0) {
        localStorage.removeItem(APP_SYNC_QUEUE_KEY);
      } else {
        localStorage.setItem(APP_SYNC_QUEUE_KEY, JSON.stringify(remaining));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onOnline = () => {
      void flushPendingAppSync();
    };
    window.addEventListener('online', onOnline);
    void flushPendingAppSync();
    return () => window.removeEventListener('online', onOnline);
  }, [flushPendingAppSync]);

  useEffect(() => { bookingsRef.current = bookings; }, [bookings]);
  useEffect(() => { calendarEventsRef.current = calendarEvents; }, [calendarEvents]);
  useEffect(() => { testimonialsRef.current = testimonials; }, [testimonials]);
  useEffect(() => { inventoryRef.current = inventory; }, [inventory]);
  useEffect(() => { eventCategoriesRef.current = eventCategories; }, [eventCategories]);
  useEffect(() => { announcementRef.current = announcement; }, [announcement]);
  useEffect(() => { callbackRequestsRef.current = callbackRequests; }, [callbackRequests]);

  // Global Toasts State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Admin Card Quick Editor State
  const [cardEditorItem, setCardEditorItem] = useState<CardEditorItem | null>(null);

  const openCardEditor = useCallback((type: CardEditorType, data: any) => {
    setCardEditorItem({ type, data });
  }, []);

  const closeCardEditor = useCallback(() => {
    setCardEditorItem(null);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const showToast = useCallback(
    (
      title: string, 
      message: string, 
      type: 'success' | 'info' | 'warning' | 'error' = 'success',
      referenceNumber?: string,
      actionLabel?: string,
      onAction?: () => void
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const newToast: ToastMessage = { id, title, message, type, referenceNumber, actionLabel, onAction };
      setToasts((prev) => [...prev, newToast]);

      setTimeout(() => {
        removeToast(id);
      }, 6500);
    },
    []
  );

  const dismissAdminAlert = useCallback((alertId: string) => {
    setAdminBookingAlerts((prev) => prev.filter((a) => a.id !== alertId));
  }, []);

  const clearAllAdminAlerts = useCallback(() => {
    setAdminBookingAlerts([]);
  }, []);

  // Admin Live Notification Trigger
  const triggerAdminLiveNotification = useCallback(
    (alertData: {
      category: AdminAlertCategory;
      title: string;
      message: string;
      priority?: 'normal' | 'high' | 'urgent';
      booking?: Booking;
      callback?: CallbackRequest;
      testimonial?: Testimonial;
      actionType?: 'review_booking' | 'confirm_booking' | 'view_callbacks' | 'call_client' | 'view_reviews' | 'approve_review' | 'view_logs' | 'dismiss';
      metadata?: Record<string, any>;
      source?: 'quick_booking' | 'firestore_live' | 'manual' | 'client_action';
    }) => {
      const alertId = `alert-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const newAlert: AdminLiveAlert = {
        id: alertId,
        category: alertData.category,
        title: alertData.title,
        message: alertData.message,
        priority: alertData.priority || 'normal',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isRead: false,
        booking: alertData.booking,
        callback: alertData.callback,
        testimonial: alertData.testimonial,
        actionType: alertData.actionType,
        metadata: alertData.metadata,
        source: alertData.source || 'manual',
      };

      setAdminBookingAlerts((prev) => [newAlert, ...prev.slice(0, 14)]);
      playAdminBookingChime();

      // Also trigger global toast notification
      showToast(
        alertData.title,
        alertData.message,
        alertData.priority === 'urgent' ? 'warning' : 'info',
        alertData.booking?.referenceNumber,
        alertData.category === 'booking' ? 'Review in Admin' : alertData.category === 'callback' ? 'View Callbacks' : 'Open Admin',
        () => {
          setCurrentPage('admin');
        }
      );
    },
    [setCurrentPage, showToast]
  );

  const triggerQuickBookingAlert = useCallback(
    (booking: Booking, source: 'quick_booking' | 'firestore_live' | 'manual' = 'quick_booking') => {
      triggerAdminLiveNotification({
        category: 'booking',
        title: '⚡ New Booking Request!',
        message: `${booking.clientName} requested ${booking.eventType.replace('_', ' ')} (${booking.eventDate}). Ref: #${booking.referenceNumber}`,
        priority: 'urgent',
        booking,
        actionType: 'review_booking',
        source,
      });
    },
    [triggerAdminLiveNotification]
  );

  // Activity Logs Management
  const logActivity = useCallback(
    async (
      category: ActivityLogCategory,
      action: string,
      title: string,
      description: string,
      metadata?: Record<string, any>
    ) => {
      const newLog: ActivityLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        category,
        action,
        title,
        description,
        performedBy: currentAdminUser
          ? {
              userId: currentAdminUser.userId,
              name: currentAdminUser.name,
              role: currentAdminUser.roleTitle,
              isSystem: false,
            }
          : {
              name: metadata?.clientName || 'System',
              role: metadata?.clientName ? 'Client Web Portal' : 'System Automation',
              isSystem: !metadata?.clientName,
            },
        metadata,
        timestamp: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      setActivityLogs((prev) => [newLog, ...prev]);
      saveActivityLogToStore(newLog).catch(console.error);
    },
    [currentAdminUser]
  );

  const deleteActivityLog = useCallback(async (id: string) => {
    lastAppWriteAtRef.current = Date.now();
    setActivityLogs((prev) => prev.filter((l) => l.id !== id));
    deleteActivityLogFromStore(id).catch(() => enqueueAppSync({ kind: 'delete_activity_log', id }));
  }, [enqueueAppSync]);

  const clearAllActivityLogs = useCallback(async () => {
    lastAppWriteAtRef.current = Date.now();
    const ids = activityLogs.map((l) => l.id);
    setActivityLogs([]);
    clearAllActivityLogsFromStore(ids).catch(() => enqueueAppSync({ kind: 'clear_activity_logs', ids }));
  }, [activityLogs, enqueueAppSync]);

  const refreshActivityLogs = useCallback(async () => {
    setIsActivityLogsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsActivityLogsLoading(false);
  }, []);

  const notifyVisitorRemoteUpdate = useCallback(
    (key: string, title: string, message: string, targetPage?: Page) => {
      const now = Date.now();
      const prevAt = lastRemoteToastMapRef.current[key] || 0;
      if (now - prevAt < 4000) return;
      lastRemoteToastMapRef.current[key] = now;
      showToast(
        title,
        message,
        'info',
        undefined,
        targetPage ? 'View Live' : undefined,
        targetPage ? () => setCurrentPage(targetPage) : undefined
      );
    },
    [setCurrentPage, showToast]
  );

  const updateAnnouncement = (updates: Partial<SiteAnnouncement>) => {
    lastAppWriteAtRef.current = Date.now();
    const updated = { ...announcementRef.current, ...updates };
    announcementRef.current = updated;
    setAnnouncement(updated);
    saveSiteSettingsToStore({ announcement: updated }).catch(() =>
      enqueueAppSync({ kind: 'save_site_settings', settings: { announcement: updated } })
    );
    logActivity(
      'settings_update',
      'ANNOUNCEMENT_UPDATED',
      'Site Announcement Updated',
      `Updated announcement banner (${updated.enabled ? 'Enabled' : 'Disabled'}): "${updated.message.slice(0, 80)}"`,
      { enabled: updated.enabled, badge: updated.badge }
    );
    showToast('Announcement Updated', 'Live site promotion banner updated for all visitors.', 'success');
  };

  const clearAnnouncement = () => {
    lastAppWriteAtRef.current = Date.now();
    const cleared: SiteAnnouncement = {
      ...INITIAL_ANNOUNCEMENT,
      enabled: false,
      message: '',
    };
    announcementRef.current = cleared;
    setAnnouncement(cleared);
    saveSiteSettingsToStore({ announcement: cleared }).catch(() =>
      enqueueAppSync({ kind: 'save_site_settings', settings: { announcement: cleared } })
    );
    logActivity(
      'deletion',
      'ANNOUNCEMENT_CLEARED',
      'Site Announcement Removed',
      'Removed live announcement banner across the public site.'
    );
    showToast('Banner Removed', 'Live announcement banner cleared across all visitor views.', 'info');
  };

  const resetAnnouncementToDefault = () => {
    lastAppWriteAtRef.current = Date.now();
    announcementRef.current = INITIAL_ANNOUNCEMENT;
    setAnnouncement(INITIAL_ANNOUNCEMENT);
    saveSiteSettingsToStore({ announcement: INITIAL_ANNOUNCEMENT }).catch(() =>
      enqueueAppSync({ kind: 'save_site_settings', settings: { announcement: INITIAL_ANNOUNCEMENT } })
    );
    logActivity(
      'settings_update',
      'ANNOUNCEMENT_RESET',
      'Site Announcement Reset to Default',
      'Restored default promotion banner settings.'
    );
    showToast('Announcement Reset', 'Default site promotion banner restored.', 'info');
  };

  // Splash Screen (Accessible anytime via Navbar/Footer without blocking instant initial load)
  const [isSplashScreenOpen, setIsSplashScreenOpen] = useState<boolean>(false);

  const openSplashScreen = useCallback(() => {
    setIsSplashScreenOpen(true);
  }, []);

  const closeSplashScreen = useCallback(() => {
    setIsSplashScreenOpen(false);
  }, []);

  // Email Confirmation Mock Modal
  const [isEmailModalOpen, setIsEmailModalOpen] = useState<boolean>(false);
  const [activeEmailConfirmation, setActiveEmailConfirmation] = useState<EmailConfirmationData | null>(null);

  // Global Command Palette & Search Modal
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);
  const toggleSearch = useCallback(() => setIsSearchOpen(prev => !prev), []);

  // Keyboard Shortcuts Guide Modal
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const openShortcuts = useCallback(() => setIsShortcutsOpen(true), []);
  const closeShortcuts = useCallback(() => setIsShortcutsOpen(false), []);
  const toggleShortcuts = useCallback(() => setIsShortcutsOpen(prev => !prev), []);

  const openEmailModal = useCallback((data: EmailConfirmationData) => {
    setActiveEmailConfirmation(data);
    setIsEmailModalOpen(true);
  }, []);

  const closeEmailModal = useCallback(() => {
    setIsEmailModalOpen(false);
  }, []);

  // Buffer Days: By default 2 days BEFORE event unavailable for setup/tent rigging/staging
  const [bufferDaysBefore, setBufferDaysBeforeState] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.BUFFER_BEFORE);
      return saved !== null ? parseInt(saved, 10) : 2;
    } catch {
      return 2;
    }
  });

  const [bufferDaysAfter, setBufferDaysAfterState] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.BUFFER_AFTER);
      return saved !== null ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  const setBufferDaysBefore = (days: number) => {
    lastAppWriteAtRef.current = Date.now();
    const clamped = Math.max(0, Math.min(10, days));
    const prevDays = bufferDaysBefore;
    setBufferDaysBeforeState(clamped);
    saveSiteSettingsToStore({ bufferDaysBefore: clamped }).catch(console.error);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.BUFFER_BEFORE, clamped.toString());
    } catch {
      // ignore
    }
    logActivity(
      'settings_update',
      'BUFFER_BEFORE_UPDATED',
      `Pre-Event Setup Buffer Set to ${clamped} Day(s)`,
      `Updated setup buffer from ${prevDays} to ${clamped} day(s) before confirmed event dates.`,
      { settingKey: 'bufferDaysBefore', oldValue: prevDays, newValue: clamped }
    );
    showToast('Setup Buffer Updated', `${clamped} day${clamped === 1 ? '' : 's'} prior to event now set as unavailable for logistics/rigging.`, 'info');
  };

  const setBufferDaysAfter = (days: number) => {
    lastAppWriteAtRef.current = Date.now();
    const clamped = Math.max(0, Math.min(10, days));
    const prevDays = bufferDaysAfter;
    setBufferDaysAfterState(clamped);
    saveSiteSettingsToStore({ bufferDaysAfter: clamped }).catch(console.error);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.BUFFER_AFTER, clamped.toString());
    } catch {
      // ignore
    }
    logActivity(
      'settings_update',
      'BUFFER_AFTER_UPDATED',
      `Post-Event Teardown Buffer Set to ${clamped} Day(s)`,
      `Updated recovery buffer from ${prevDays} to ${clamped} day(s) after event dates.`,
      { settingKey: 'bufferDaysAfter', oldValue: prevDays, newValue: clamped }
    );
    showToast('Teardown Buffer Updated', `${clamped} day${clamped === 1 ? '' : 's'} after event now set as unavailable for fleet recovery.`, 'info');
  };

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.SERVICES, JSON.stringify(services));
    } catch {
      // ignore
    }
  }, [services]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.ADMIN_USERS, JSON.stringify(adminUsers));
    } catch {
      // ignore
    }
  }, [adminUsers]);

  useEffect(() => {
    try {
      if (currentAdminUser) {
        localStorage.setItem(LOCAL_STORAGE_KEYS.ACTIVE_USER, JSON.stringify(sanitizeAdminForSession(currentAdminUser)));
        localStorage.setItem(LOCAL_STORAGE_KEYS.ADMIN_AUTH, 'true');
      } else {
        localStorage.removeItem(LOCAL_STORAGE_KEYS.ACTIVE_USER);
        localStorage.removeItem(LOCAL_STORAGE_KEYS.ADMIN_AUTH);
      }
    } catch {
      // ignore
    }
  }, [currentAdminUser]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.CALENDAR, JSON.stringify(calendarEvents));
    } catch {
      // ignore
    }
  }, [calendarEvents]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.TESTIMONIALS, JSON.stringify(testimonials));
    } catch {
      // ignore
    }
  }, [testimonials]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
    } catch {
      // ignore
    }
  }, [inventory]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.GALLERY, JSON.stringify(galleryItems));
    } catch {
      // ignore
    }
  }, [galleryItems]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.CALLBACKS, JSON.stringify(callbackRequests));
    } catch {
      // ignore
    }
  }, [callbackRequests]);

  // Real-time synchronization listeners across tabs and Cloud Firestore
  useEffect(() => {
    const initialDataset = {
      calendarEvents: INITIAL_CALENDAR_EVENTS,
      bookings: INITIAL_BOOKINGS,
      services: INITIAL_SERVICES,
      galleryItems: GALLERY_ITEMS,
      eventCategories: INITIAL_EVENT_CATEGORIES,
      testimonials: INITIAL_TESTIMONIALS,
      inventory: INVENTORY_ITEMS,
      callbackRequests: INITIAL_CALLBACK_REQUESTS,
      announcement: INITIAL_ANNOUNCEMENT,
      bufferDaysBefore: 2,
      bufferDaysAfter: 0,
      activityLogs: INITIAL_ACTIVITY_LOGS,
    };

    // Bootstrap only non-demo settings defaults locally
    seedInitialDataIfEmpty(initialDataset);

    // One-time browser local cache clean-slate migration (preserves owner credentials)
    try {
      if (!localStorage.getItem('sbl_clean_slate_local_v1')) {
        localStorage.setItem('sbl_clean_slate_local_v1', '1');
        clearWorkspaceLocalCache();
        setBookings([]);
        setCalendarEvents([]);
        setTestimonials([]);
        setInventory([]);
        setCallbackRequests([]);
        setEventCategories([]);
        setActivityLogs([]);
        setAnnouncement(INITIAL_ANNOUNCEMENT);
        contentSync.clearAllContentState();
      }
    } catch {
      // ignore
    }

    // One-time Cloud Firestore legacy demo data cleanup (preserves Major Admin login)
    runOneTimeLegacyCleanup()
      .then((didClean) => {
        if (didClean) {
          clearWorkspaceLocalCache();
          setBookings([]);
          setCalendarEvents([]);
          setTestimonials([]);
          setInventory([]);
          setCallbackRequests([]);
          setEventCategories([]);
          setActivityLogs([]);
          setAnnouncement(INITIAL_ANNOUNCEMENT);
          contentSync.clearAllContentState();
        }
      })
      .catch((err) => console.warn('[AppContext] Legacy cleanup skipped:', err));

    // 1. Local Storage Event Subscriptions (fast intra-browser/tab sync)
    const unsubCalendar = subscribeToLocalStore(STORAGE_KEYS.CALENDAR, (events) => {
      if (events && Array.isArray(events)) setCalendarEvents(events);
    });
    const unsubBookings = subscribeToLocalStore(STORAGE_KEYS.BOOKINGS, (b) => {
      if (b && Array.isArray(b)) setBookings(b);
    });
    const unsubCategories = subscribeToLocalStore(STORAGE_KEYS.CATEGORIES, (c) => {
      if (c && Array.isArray(c)) setEventCategories(c);
    });
    const unsubCallbacks = subscribeToLocalStore(STORAGE_KEYS.CALLBACKS, (cb) => {
      if (cb && Array.isArray(cb)) setCallbackRequests(cb);
    });
    const unsubTestimonials = subscribeToLocalStore(STORAGE_KEYS.TESTIMONIALS, (tms) => {
      if (tms && Array.isArray(tms)) setTestimonials(tms);
    });
    const unsubInventory = subscribeToLocalStore(STORAGE_KEYS.INVENTORY, (inv) => {
      if (inv && Array.isArray(inv)) setInventory(inv);
    });
    const unsubAnnouncement = subscribeToLocalStore(STORAGE_KEYS.ANNOUNCEMENT, (ann) => {
      if (ann) setAnnouncement(ann);
    });
    const unsubLogs = subscribeToLocalStore(STORAGE_KEYS.ACTIVITY_LOGS, (logs) => {
      if (logs && Array.isArray(logs)) setActivityLogs(logs);
    });

    // 2. Authoritative Cloud Firestore Live Listeners for other entities
    // (Services & Gallery are managed with immediate persistence by AdminContentSyncContext)
    let initCats = false; let prevCatsHash = '';
    let initInv = false; let prevInvHash = '';
    let initTest = false; let prevTestHash = '';
    let initCal = false; let prevCalHash = '';
    let initSettings = false; let prevSettingsHash = '';

    const handleRemoteContentEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ section: 'services' | 'gallery' | 'reels' | 'tiktok'; summary: string }>).detail;
      if (!detail) return;
      const targetPage: Page | undefined =
        detail.section === 'services'
          ? 'services'
          : detail.section === 'gallery' || detail.section === 'reels' || detail.section === 'tiktok'
          ? 'gallery'
          : undefined;
      const titleMap = {
        services: 'Catalog Updated Live',
        gallery: 'Portfolio Updated Live',
        reels: 'Video Showcase Updated',
        tiktok: 'Live Hub Updated',
      };
      notifyVisitorRemoteUpdate(
        `remote-${detail.section}`,
        titleMap[detail.section],
        detail.summary,
        targetPage
      );
    };
    window.addEventListener('sbl:remote-content-updated', handleRemoteContentEvent);

    const unsubFirestoreCategories = subscribeToCategories((cloudCats, meta) => {
      if (!Array.isArray(cloudCats)) return;
      const nextHash = JSON.stringify(cloudCats);
      const isRemoteUpdate =
        initCats &&
        !meta?.hasPendingWrites &&
        nextHash !== prevCatsHash &&
        Date.now() - lastAppWriteAtRef.current > 2500;
      prevCatsHash = nextHash;
      initCats = true;

      eventCategoriesRef.current = cloudCats;
      setEventCategories(cloudCats);
      setLocalItem(STORAGE_KEYS.CATEGORIES, cloudCats);

      if (isRemoteUpdate) {
        notifyVisitorRemoteUpdate(
          'remote-categories',
          'Event Packages Updated',
          'SBL Events updated available event categories and booking options.',
          'services'
        );
      }
    });

    const unsubFirestoreInventory = subscribeToInventory((cloudInv, meta) => {
      if (!Array.isArray(cloudInv)) return;
      const nextHash = JSON.stringify(cloudInv);
      const isRemoteUpdate =
        initInv &&
        !meta?.hasPendingWrites &&
        nextHash !== prevInvHash &&
        Date.now() - lastAppWriteAtRef.current > 2500;
      prevInvHash = nextHash;
      initInv = true;

      inventoryRef.current = cloudInv;
      setInventory(cloudInv);
      setLocalItem(STORAGE_KEYS.INVENTORY, cloudInv);

      if (isRemoteUpdate) {
        notifyVisitorRemoteUpdate(
          'remote-inventory',
          'Equipment Fleet Updated',
          'Live warehouse stock levels and hire rates were updated.',
          'calendar'
        );
      }
    });

    const unsubFirestoreTestimonials = subscribeToTestimonials((cloudTestimonials, meta) => {
      if (!Array.isArray(cloudTestimonials)) return;
      const nextHash = JSON.stringify(cloudTestimonials);
      const isRemoteUpdate =
        initTest &&
        !meta?.hasPendingWrites &&
        nextHash !== prevTestHash &&
        Date.now() - lastAppWriteAtRef.current > 2500;
      prevTestHash = nextHash;
      initTest = true;

      testimonialsRef.current = cloudTestimonials;
      setTestimonials(cloudTestimonials);
      setLocalItem(STORAGE_KEYS.TESTIMONIALS, cloudTestimonials);

      if (isRemoteUpdate) {
        notifyVisitorRemoteUpdate(
          'remote-testimonials',
          'Client Reviews Updated',
          'Fresh verified event reviews are now live.',
          'testimonials'
        );
      }
    });

    const unsubFirestoreCalendar = subscribeToCalendarEvents((cloudEvents, meta) => {
      if (!Array.isArray(cloudEvents)) return;
      const nextHash = JSON.stringify(cloudEvents);
      const isRemoteUpdate =
        initCal &&
        !meta?.hasPendingWrites &&
        nextHash !== prevCalHash &&
        Date.now() - lastAppWriteAtRef.current > 2500;
      prevCalHash = nextHash;
      initCal = true;

      calendarEventsRef.current = cloudEvents;
      setCalendarEvents(cloudEvents);
      setLocalItem(STORAGE_KEYS.CALENDAR, cloudEvents);

      if (isRemoteUpdate) {
        notifyVisitorRemoteUpdate(
          'remote-calendar',
          'Event Schedule Updated',
          'Live calendar dates and booking availability were updated.',
          'calendar'
        );
      }
    });

    const unsubFirestoreBookings = subscribeToBookings((cloudBookings) => {
      if (cloudBookings && Array.isArray(cloudBookings)) {
        bookingsRef.current = cloudBookings;
        setBookings(cloudBookings);
        setLocalItem(STORAGE_KEYS.BOOKINGS, cloudBookings);
      }
    });

    const unsubFirestoreCallbacks = subscribeToCallbacks((cloudCallbacks) => {
      if (cloudCallbacks && Array.isArray(cloudCallbacks)) {
        callbackRequestsRef.current = cloudCallbacks;
        setCallbackRequests(cloudCallbacks);
        setLocalItem(STORAGE_KEYS.CALLBACKS, cloudCallbacks);
      }
    });

    const unsubFirestoreSettings = subscribeToSiteSettings((cloudSettings, meta) => {
      if (!cloudSettings) return;
      const nextHash = JSON.stringify(cloudSettings);
      const isRemoteUpdate =
        initSettings &&
        !meta?.hasPendingWrites &&
        nextHash !== prevSettingsHash &&
        Date.now() - lastAppWriteAtRef.current > 2500;
      prevSettingsHash = nextHash;
      initSettings = true;

      if (cloudSettings.announcement) {
        announcementRef.current = cloudSettings.announcement;
        setAnnouncement(cloudSettings.announcement);
        setLocalItem(STORAGE_KEYS.ANNOUNCEMENT, cloudSettings.announcement);
      }
      if (cloudSettings.bufferDaysBefore !== undefined) {
        setBufferDaysBeforeState(cloudSettings.bufferDaysBefore);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEYS.BUFFER_BEFORE, cloudSettings.bufferDaysBefore.toString());
        } catch {
          // ignore
        }
      }
      if (cloudSettings.bufferDaysAfter !== undefined) {
        setBufferDaysAfterState(cloudSettings.bufferDaysAfter);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEYS.BUFFER_AFTER, cloudSettings.bufferDaysAfter.toString());
        } catch {
          // ignore
        }
      }

      if (isRemoteUpdate && cloudSettings.announcement?.enabled && cloudSettings.announcement?.message) {
        notifyVisitorRemoteUpdate(
          'remote-announcement',
          cloudSettings.announcement.badge || 'SBL Live Notice',
          cloudSettings.announcement.message
        );
      }
    });

    const unsubFirestoreAdminCreds = subscribeToAdminCredentials((cloudUsers) => {
      if (cloudUsers && cloudUsers.length > 0) {
        const legacySubSet = new Set<string>(LEGACY_DEMO_DOC_IDS.subAdminIds);
        const filtered = cloudUsers.filter((u) => !legacySubSet.has(u.id));
        const normalized = (filtered.length > 0 ? filtered : INITIAL_ADMIN_USERS).map((u) => ({
          ...u,
          email:
            u.email === 'najibshafiq@sblevents.com' ||
            u.email === 'hamzakizza4@gmail.com' ||
            u.id === 'admin-major-1000'
              ? APP_ENV.contactEmail
              : u.email,
          name: u.id === 'admin-major-1000' && u.name.includes('SBL General Director') ? 'Major Admin' : u.name,
          password: u.password && !isPasswordHashed(u.password) ? hashPassword(u.password) : u.password,
        }));
        setAdminUsers(normalized);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEYS.ADMIN_USERS, JSON.stringify(normalized));
        } catch {
          // ignore
        }
      }
    });

    const unsubFirestoreLogs = subscribeToActivityLogs((cloudLogs) => {
      if (Array.isArray(cloudLogs)) {
        setActivityLogs(cloudLogs);
        setLocalItem(STORAGE_KEYS.ACTIVITY_LOGS, cloudLogs);
      }
    });

    return () => {
      window.removeEventListener('sbl:remote-content-updated', handleRemoteContentEvent);
      unsubCalendar();
      unsubBookings();
      unsubCategories();
      unsubCallbacks();
      unsubTestimonials();
      unsubInventory();
      unsubAnnouncement();
      unsubLogs();

      // Cloud Firestore unsubscriptions
      unsubFirestoreCategories();
      unsubFirestoreInventory();
      unsubFirestoreTestimonials();
      unsubFirestoreCalendar();
      unsubFirestoreBookings();
      unsubFirestoreCallbacks();
      unsubFirestoreSettings();
      unsubFirestoreAdminCreds();
      unsubFirestoreLogs();
    };
  }, [notifyVisitorRemoteUpdate]);

  // Lightning Fast Sync: Instant in-memory refresh with zero artificial delays
  const fastSync = useCallback(async () => {
    setIsBookingsLoading(false);
    try {
      await flushPendingAppSync();
      const savedBookings = localStorage.getItem(LOCAL_STORAGE_KEYS.BOOKINGS);
      if (savedBookings) {
        const parsed = JSON.parse(savedBookings);
        if (Array.isArray(parsed)) setBookings(parsed);
      }
      // Refresh content sync from cloud
      contentSync.forceRefreshFromCloud().catch(console.error);
      const savedCalendar = localStorage.getItem(LOCAL_STORAGE_KEYS.CALENDAR);
      if (savedCalendar) {
        const parsed = JSON.parse(savedCalendar);
        if (Array.isArray(parsed)) setCalendarEvents(parsed);
      }
      const savedInventory = localStorage.getItem(LOCAL_STORAGE_KEYS.INVENTORY);
      if (savedInventory) {
        const parsed = JSON.parse(savedInventory);
        if (Array.isArray(parsed)) setInventory(parsed);
      }
      const savedCallbacks = localStorage.getItem(LOCAL_STORAGE_KEYS.CALLBACKS);
      if (savedCallbacks) {
        const parsed = JSON.parse(savedCallbacks);
        if (Array.isArray(parsed)) setCallbackRequests(parsed);
      }
      const savedLogs = localStorage.getItem(LOCAL_STORAGE_KEYS.ACTIVITY_LOGS);
      if (savedLogs) {
        const parsed = JSON.parse(savedLogs);
        if (Array.isArray(parsed)) setActivityLogs(parsed);
      }
      const savedCategories = localStorage.getItem(LOCAL_STORAGE_KEYS.CATEGORIES);
      if (savedCategories) {
        const parsed = JSON.parse(savedCategories);
        if (Array.isArray(parsed)) setEventCategories(parsed);
      }
    } catch (err) {
      console.warn('[Fast Sync] Local re-check notice:', err);
    }
  }, [flushPendingAppSync]);

  const simulateFirestoreFetch = useCallback(async () => {
    await fastSync();
  }, [fastSync]);

  const triggerMockEmailConfirmation = useCallback((
    booking: Booking | { referenceNumber: string; clientName: string; email?: string; phone: string; eventType: string; eventDate: string; location: string; durationDays?: number; guestCount?: number; selectedServices?: string[]; customRequests?: string; createdAt?: string },
    customEmail?: string
  ) => {
    const targetEmail = customEmail || (booking as any).email || `${booking.clientName.toLowerCase().replace(/\s+/g, '')}@client.com`;
    const emailData: EmailConfirmationData = {
      referenceNumber: booking.referenceNumber,
      clientName: booking.clientName,
      email: targetEmail,
      phone: booking.phone,
      eventType: booking.eventType,
      eventDate: booking.eventDate,
      location: booking.location,
      durationDays: booking.durationDays || 1,
      guestCount: booking.guestCount || 300,
      selectedServices: booking.selectedServices || [],
      customRequests: booking.customRequests || '',
      createdAt: booking.createdAt || new Date().toISOString().split('T')[0],
    };

    setActiveEmailConfirmation(emailData);
    setIsEmailModalOpen(true);

    showToast(
      '📧 Email Confirmation Dispatched',
      `Booking Ref #${booking.referenceNumber} receipt sent to ${targetEmail}. Click to view details.`,
      'success',
      booking.referenceNumber,
      'View Receipt',
      () => {
        setActiveEmailConfirmation(emailData);
        setIsEmailModalOpen(true);
      }
    );
  }, []);

  // User normalization helper (handles 'sbl 1000', 'sbl1000', 'SBL 1000')
  const normalizeId = (str: string) => str.toLowerCase().replace(/\s+/g, '');

  const findMatchingAdmin = (userIdOrPin: string): AdminUser | undefined => {
    const inputClean = userIdOrPin.trim();
    return adminUsers.find((u) => {
      const matchesId = normalizeId(u.userId) === normalizeId(inputClean);
      const matchesEmail = u.email.toLowerCase() === inputClean.toLowerCase();
      const matchesMajorAlias =
        u.isMajorAdmin && (normalizeId(inputClean) === 'majoradmin' || normalizeId(inputClean) === 'admin');
      return matchesId || matchesEmail || matchesMajorAlias;
    });
  };

  // Stage 1 for OTP Fusion: checks ID + password without unlocking session yet
  const verifyAdminCredentials = (
    userIdOrPin: string,
    passwordInput?: string
  ): { success: boolean; user?: AdminUser; message?: string } => {
    const inputClean = userIdOrPin.trim();
    const passClean = passwordInput !== undefined ? passwordInput.trim() : '';

    if (!inputClean || !passClean) {
      return { success: false, message: 'Please enter both your User ID and Password.' };
    }

    const matchedUser = findMatchingAdmin(inputClean);
    if (!matchedUser) {
      return { success: false, message: 'Invalid User ID or Password. Please check your credentials.' };
    }

    if (!matchedUser.active) {
      return {
        success: false,
        message: 'This sub-admin account is currently inactive. Contact the Major Admin.',
      };
    }

    if (!verifyPassword(passClean, matchedUser.password)) {
      return { success: false, message: 'Invalid User ID or Password. Please check your credentials.' };
    }

    if (!isPasswordHashed(matchedUser.password)) {
      const upgradedHash = hashPassword(passClean);
      setAdminUsers((prev) => prev.map((u) => (u.id === matchedUser.id ? { ...u, password: upgradedHash } : u)));
    }

    return { success: true, user: sanitizeAdminForSession(matchedUser) };
  };

  // Stage 2 for OTP Fusion: completes login once 6-digit OTP is verified
  const completeAdminOtpLogin = (userId: string): boolean => {
    const matchedUser = adminUsers.find((u) => u.id === userId || normalizeId(u.userId) === normalizeId(userId));
    if (!matchedUser || !matchedUser.active) {
      showToast('Authentication Error', 'Verified account could not be loaded.', 'error');
      return false;
    }

    const nowStamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const updated: AdminUser = {
      ...matchedUser,
      lastLogin: nowStamp,
    };
    const updatedList = adminUsers.map((u) => (u.id === matchedUser.id ? updated : u));
    setCurrentAdminUser(sanitizeAdminForSession(updated));
    setIsAdminLoggedIn(true);
    setAdminUsers(updatedList);

    logActivity(
      'user_login',
      'ADMIN_LOGIN',
      matchedUser.isMajorAdmin ? `Major Admin Signed In: ${matchedUser.name}` : `Staff Signed In: ${matchedUser.name}`,
      `${matchedUser.name} (${matchedUser.roleTitle}) authenticated via OTP Fusion into the SBL Management Console.`,
      { userId: matchedUser.userId, role: matchedUser.roleTitle, otpFusionVerified: true }
    );
    showToast(
      matchedUser.isMajorAdmin ? 'OTP Fusion Verified · Major Admin' : 'OTP Fusion Verified · Staff Access',
      `Logged in as ${matchedUser.name} (${matchedUser.roleTitle}).`,
      'success'
    );
    return true;
  };

  const loginAdmin = (userIdOrPin: string, passwordInput?: string) => {
    const check = verifyAdminCredentials(userIdOrPin, passwordInput);
    if (check.success && check.user) {
      return completeAdminOtpLogin(check.user.id);
    }
    showToast('Authentication Failed', check.message || 'Invalid User ID or Password.', 'error');
    return false;
  };

  const logoutAdmin = () => {
    if (currentAdminUser) {
      logActivity(
        'user_login',
        'ADMIN_LOGOUT',
        `Admin Signed Out: ${currentAdminUser.name}`,
        `${currentAdminUser.name} (${currentAdminUser.roleTitle}) signed out of the management console.`,
        { userId: currentAdminUser.userId, role: currentAdminUser.roleTitle }
      );
    }
    setIsAdminLoggedIn(false);
    setCurrentAdminUser(null);
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.ACTIVE_USER);
      localStorage.removeItem(LOCAL_STORAGE_KEYS.ADMIN_AUTH);
    } catch {
      // ignore
    }
    showToast('Logged Out', 'You have been safely signed out of the Admin Console.', 'info');
  };

  // Secure Password Change (verifies current admin password, hashes new password, syncs to Firestore, logs audit entry)
  const changeAdminPassword = (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
    targetUserId?: string
  ): { success: boolean; message: string } => {
    if (!currentAdminUser) {
      return { success: false, message: 'You must be signed in to change a password.' };
    }

    const actingUser = adminUsers.find((u) => u.id === currentAdminUser.id);
    if (!actingUser) {
      return { success: false, message: 'Current administrator account could not be verified.' };
    }

    if (!verifyPassword(currentPassword, actingUser.password)) {
      return { success: false, message: 'Your current password is incorrect.' };
    }

    const cleanNew = newPassword.trim();
    const cleanConfirm = confirmPassword.trim();

    if (cleanNew.length < 4) {
      return { success: false, message: 'New password must be at least 4 characters long.' };
    }

    if (cleanNew !== cleanConfirm) {
      return { success: false, message: 'New password and confirmation do not match.' };
    }

    const targetId = targetUserId || actingUser.id;
    const targetUser = adminUsers.find((u) => u.id === targetId);
    if (!targetUser) {
      return { success: false, message: 'Target account not found.' };
    }

    if (targetUser.id !== actingUser.id && !actingUser.isMajorAdmin) {
      return { success: false, message: 'Only the Major Admin can reset another staff member’s password.' };
    }

    const nextHash = hashPassword(cleanNew);
    const updatedAt = new Date().toISOString();
    const updatedList = adminUsers.map((u) =>
      u.id === targetUser.id ? { ...u, password: nextHash, passwordUpdatedAt: updatedAt } : u
    );

    setAdminUsers(updatedList);
    saveAdminCredentialsToFirestore(updatedList).catch(console.error);

    logActivity(
      'admin_action',
      'PASSWORD_CHANGED',
      targetUser.id === actingUser.id
        ? `Password Changed: ${targetUser.name}`
        : `Password Reset for ${targetUser.name}`,
      `${actingUser.name} (${actingUser.userId}) updated security credentials for ${targetUser.name} (${targetUser.userId}).`,
      {
        targetUserId: targetUser.userId,
        targetName: targetUser.name,
        changedBy: actingUser.userId,
      }
    );

    showToast(
      'Password Updated',
      `Security credentials for ${targetUser.name} (${targetUser.userId}) have been updated.`,
      'success'
    );
    return { success: true, message: 'Password updated successfully.' };
  };

  // Sub-Admin Management Functions
  const addAdminUser = (userData: Omit<AdminUser, 'id' | 'createdAt'>) => {
    const newUser: AdminUser = {
      ...userData,
      password: hashPassword(userData.password || '123'),
      id: `admin-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      active: true,
    };
    const updatedList = [...adminUsers, newUser];
    setAdminUsers(updatedList);
    saveAdminCredentialsToFirestore(updatedList).catch(console.error);
    logActivity(
      'admin_action',
      'SUBADMIN_CREATED',
      `Sub-Admin Created: ${newUser.name}`,
      `Created staff account ${newUser.name} (${newUser.userId}) as ${newUser.roleTitle}.`,
      { targetUserId: newUser.userId, targetName: newUser.name, role: newUser.roleTitle }
    );
    showToast('Sub-Admin Created', `Employee ${newUser.name} (User ID: ${newUser.userId}) registered successfully.`, 'success');
  };

  const updateAdminUser = (id: string, updates: Partial<AdminUser>) => {
    const target = adminUsers.find((u) => u.id === id);
    const sanitizedUpdates: Partial<AdminUser> = { ...updates };
    const passwordWasChanged = Boolean(updates.password && updates.password.trim().length > 0);
    if (updates.password && updates.password.trim().length > 0) {
      sanitizedUpdates.password = hashPassword(updates.password);
      sanitizedUpdates.passwordUpdatedAt = new Date().toISOString();
    } else {
      delete sanitizedUpdates.password;
    }

    const updatedList = adminUsers.map((u) => (u.id === id ? { ...u, ...sanitizedUpdates } : u));
    setAdminUsers(updatedList);
    saveAdminCredentialsToFirestore(updatedList).catch(console.error);

    logActivity(
      'admin_action',
      'SUBADMIN_UPDATED',
      `Sub-Admin Updated: ${updates.name || target?.name || id}`,
      `Updated profile/permissions${passwordWasChanged ? ' & credentials' : ''} for ${updates.userId || target?.userId || id}.`,
      {
        targetUserId: updates.userId || target?.userId,
        targetName: updates.name || target?.name,
        passwordUpdated: passwordWasChanged,
      }
    );
    showToast('Employee Updated', 'Account details and permissions saved.', 'info');
  };

  const deleteAdminUser = (id: string) => {
    const target = adminUsers.find((u) => u.id === id);
    if (target?.isMajorAdmin) {
      showToast('Cannot Delete Major Admin', 'The root Major Admin account is protected.', 'warning');
      return;
    }
    const updatedList = adminUsers.filter((u) => u.id !== id);
    setAdminUsers(updatedList);
    saveAdminCredentialsToFirestore(updatedList).then((ok) => {
      if (!ok) enqueueAppSync({ kind: 'save_admin_users', users: updatedList });
    });
    logActivity(
      'deletion',
      'SUBADMIN_DELETED',
      `Sub-Admin Deleted: ${target?.name || id}`,
      `Removed sub-admin account ${target?.name || id} (${target?.userId || id}) from console access.`,
      { targetUserId: target?.userId, targetName: target?.name, role: target?.roleTitle }
    );
    showToast('Sub-Admin Removed', `Account ${target?.name} was deleted.`, 'info');
  };

  const toggleAdminUserStatus = (id: string) => {
    let changedUser: AdminUser | null = null;
    let nextActiveState = false;
    const updatedList = adminUsers.map((u) => {
      if (u.id === id) {
        if (u.isMajorAdmin) return u;
        nextActiveState = !u.active;
        changedUser = { ...u, active: nextActiveState };
        return changedUser;
      }
      return u;
    });
    setAdminUsers(updatedList);
    if (changedUser) {
      saveAdminCredentialsToFirestore(updatedList).catch(console.error);
      const u = changedUser as AdminUser;
      logActivity(
        'admin_action',
        nextActiveState ? 'SUBADMIN_ACTIVATED' : 'SUBADMIN_SUSPENDED',
        `Staff ${nextActiveState ? 'Activated' : 'Suspended'}: ${u.name}`,
        `${u.name} (${u.userId}) status changed to ${nextActiveState ? 'Active' : 'Suspended'}.`,
        { targetUserId: u.userId, oldValue: !nextActiveState, newValue: nextActiveState }
      );
      showToast(
        nextActiveState ? 'Employee Activated' : 'Employee Deactivated',
        `${u.name} is now ${nextActiveState ? 'active' : 'suspended'}.`,
        'info'
      );
    }
  };

  const addBooking = (bookingData: Omit<Booking, 'id' | 'referenceNumber' | 'createdAt' | 'status'>): Booking | null => {
    // 0. Public Booking Rate Limiting & Abuse Prevention (Admins are exempt)
    if (!isAdminLoggedIn) {
      const rateCheck = checkBookingRateLimit(false);
      if (!rateCheck.allowed) {
        showToast(
          'Submission Rate Limit',
          rateCheck.message || `Please wait ${rateCheck.remainingSeconds}s before submitting another booking.`,
          'warning'
        );
        return null;
      }

      // Check duplicate spam
      const signature = `${bookingData.clientName}_${bookingData.phone}_${bookingData.eventDate}_${bookingData.eventType}`;
      if (isDuplicatePayload('booking', signature, 30)) {
        showToast(
          'Duplicate Request',
          'Your booking request was already submitted a moment ago. Our dispatch team is processing it!',
          'info'
        );
        return null;
      }
    }

    // 1. Prevent selecting past dates
    if (isPastDate(bookingData.eventDate)) {
      showToast(
        'Invalid Date Selection',
        'Past dates cannot be booked. Please select today or an upcoming date.',
        'error'
      );
      return null;
    }

    // 2. Check if requested date or duration falls on a confirmed date or buffer days (before / after)
    const conflictCheck = checkDateRangeBlocked(
      bookingData.eventDate, 
      bookingData.durationDays || 1, 
      bookings, 
      calendarEvents,
      bufferDaysBefore,
      bufferDaysAfter
    );

    if (conflictCheck.isBlocked && conflictCheck.conflict) {
      showToast(
        'Selected Date Unavailable',
        `Date ${conflictCheck.conflict.date} is unavailable (${conflictCheck.conflict.reason}). Please select an alternate date.`,
        'error'
      );
      return null;
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const refNum = `SBL-${new Date().getFullYear()}-${randomSuffix}`;
    const newBooking: Booking = {
      ...bookingData,
      id: `bkg-${Date.now()}`,
      referenceNumber: refNum,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'pending',
    };

    setBookings((prev) => [newBooking, ...prev]);
    if (!isAdminLoggedIn) {
      recordBookingSubmission();
    }
    saveBookingToStore(newBooking).catch(console.error);

    const recipientEmail = newBooking.email || `${newBooking.clientName.toLowerCase().replace(/\s+/g, '')}@client.com`;
    const emailData: EmailConfirmationData = {
      referenceNumber: newBooking.referenceNumber,
      clientName: newBooking.clientName,
      email: recipientEmail,
      phone: newBooking.phone,
      eventType: newBooking.eventType,
      eventDate: newBooking.eventDate,
      location: newBooking.location,
      durationDays: newBooking.durationDays,
      guestCount: newBooking.guestCount,
      selectedServices: newBooking.selectedServices,
      customRequests: newBooking.customRequests,
      createdAt: newBooking.createdAt,
    };

    setActiveEmailConfirmation(emailData);

    // High-visibility success notification with Reference Number and Mock Email trigger
    showToast(
      '🎉 Booking Received & Email Sent!',
      `Reference #${refNum}. Official confirmation receipt sent to ${recipientEmail}. SBL dispatch team is reviewing your schedule.`,
      'success',
      refNum,
      'View Receipt',
      () => {
        setActiveEmailConfirmation(emailData);
        setIsEmailModalOpen(true);
      }
    );

    // Trigger Admin Quick Booking Toast Alert
    triggerQuickBookingAlert(newBooking, newBooking.isQuickBooking ? 'quick_booking' : 'manual');

    logActivity(
      'booking_change',
      'BOOKING_CREATED',
      `New Booking Submitted: Ref #${refNum}`,
      `${newBooking.clientName} booked for ${newBooking.eventType.replace('_', ' ')} (${newBooking.eventDate}). Total: UGX ${(newBooking.estimatedTotal || 0).toLocaleString()}`,
      {
        referenceNumber: newBooking.referenceNumber,
        clientName: newBooking.clientName,
        eventType: newBooking.eventType,
        eventDate: newBooking.eventDate,
        location: newBooking.location,
        estimatedTotal: newBooking.estimatedTotal
      }
    );

    return newBooking;
  };

  const updateBooking = (id: string, updates: Partial<Booking>) => {
    const targetBooking = bookings.find((b) => b.id === id);
    if (!targetBooking) return;

    const updatedBooking = { ...targetBooking, ...updates };

    setBookings((prev) =>
      prev.map((b) => (b.id === id ? updatedBooking : b))
    );

    updateBookingInStore(id, updates).catch(console.error);

    // Sync Calendar if eventDate, eventType, clientName or location changed
    if (updates.eventDate || updates.eventType || updates.clientName || updates.location || updates.status) {
      const calEventId = `cal-evt-${id}`;
      const serviceNames = updatedBooking.selectedServices.map(
        (sId) => services.find((s) => s.id === sId)?.title || sId
      );
      const updatedCalEvent: CalendarEvent = {
        id: calEventId,
        title: `${updatedBooking.eventType === 'wedding' ? 'Wedding' : updatedBooking.eventType.toUpperCase()}: ${updatedBooking.clientName}`,
        eventType: updatedBooking.eventType,
        startDate: updatedBooking.eventDate,
        endDate: updatedBooking.endDate || updatedBooking.eventDate,
        location: updatedBooking.location || 'Client Venue',
        status: updatedBooking.status === 'confirmed' ? 'booked' : 'tentative',
        servicesSummary: serviceNames,
        clientName: updatedBooking.clientName,
        guestCount: updatedBooking.guestCount,
        isPublic: false,
        relatedBookingId: updatedBooking.id,
      };
      setCalendarEvents((prev) => {
        const idx = prev.findIndex((e) => e.id === calEventId);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = updatedCalEvent;
          return next;
        }
        return [...prev, updatedCalEvent];
      });
      saveCalendarEventToStore(updatedCalEvent).catch(console.error);
    }

    logActivity(
      'booking_change',
      'BOOKING_UPDATED',
      `Booking #${targetBooking.referenceNumber} Details Updated`,
      `Updated details for ${targetBooking.clientName} (${targetBooking.referenceNumber}).`,
      { referenceNumber: targetBooking.referenceNumber, updates }
    );

    showToast('Booking Updated', `Booking #${targetBooking.referenceNumber} has been successfully updated.`, 'success');
  };

  const updateBookingStatus = (id: string, status: BookingStatus, notes?: string) => {
    lastAppWriteAtRef.current = Date.now();
    const targetBooking = bookingsRef.current.find((b) => b.id === id);

    const nextBookings = bookingsRef.current.map((b) => {
      if (b.id === id) {
        return {
          ...b,
          status,
          notes: notes !== undefined ? notes : b.notes,
        };
      }
      return b;
    });
    bookingsRef.current = nextBookings;
    setBookings(nextBookings);

    updateBookingInStore(id, {
      status,
      ...(notes !== undefined ? { notes } : {})
    }).catch(console.error);

    if (targetBooking) {
      logActivity(
        'booking_change',
        'STATUS_UPDATED',
        `Booking #${targetBooking.referenceNumber} Status: ${status.toUpperCase()}`,
        `Status updated from ${targetBooking.status} to ${status}${notes ? ` (Notes: ${notes})` : ''}.`,
        {
          referenceNumber: targetBooking.referenceNumber,
          clientName: targetBooking.clientName,
          oldStatus: targetBooking.status,
          newStatus: status,
          notes
        }
      );
      if (isAdminLoggedIn) {
        triggerAdminLiveNotification({
          category: 'booking',
          title: `Booking #${targetBooking.referenceNumber} Status Updated`,
          message: `Status set to ${status.toUpperCase()} for ${targetBooking.clientName}.`,
          booking: { ...targetBooking, status },
          actionType: 'review_booking'
        });
      }
    }

    // Sync with Calendar: When confirmed by employee in admin panel, place onto the calendar
    if (targetBooking) {
      const calEventId = `cal-evt-${id}`;

      if (status === 'confirmed') {
        const serviceNames = targetBooking.selectedServices.map(
          (sId) => services.find((s) => s.id === sId)?.title || sId
        );

        const confirmedEvent: CalendarEvent = {
          id: calEventId,
          title: `${targetBooking.eventType === 'wedding' ? 'Wedding' : targetBooking.eventType.toUpperCase()}: ${targetBooking.clientName}`,
          eventType: targetBooking.eventType,
          startDate: targetBooking.eventDate,
          endDate: targetBooking.endDate || targetBooking.eventDate,
          location: targetBooking.location || 'Client Venue',
          status: 'booked',
          servicesSummary: serviceNames,
          clientName: targetBooking.clientName,
          guestCount: targetBooking.guestCount,
        };

        const nextEvents = [...calendarEventsRef.current.filter((e) => e.id !== calEventId), confirmedEvent];
        calendarEventsRef.current = nextEvents;
        setCalendarEvents(nextEvents);
        saveCalendarEventToStore(confirmedEvent).catch(console.error);

        showToast('Booking Confirmed & Placed in Calendar', `Event for ${targetBooking.clientName} is now officially scheduled and locked on the calendar with a 2-day buffer.`, 'success');
        return;
      } else if (status === 'cancelled' || status === 'pending') {
        // If booking is reverted to pending or cancelled, remove from the live calendar so dates become available
        const nextEvents = calendarEventsRef.current.filter((e) => e.id !== calEventId);
        calendarEventsRef.current = nextEvents;
        setCalendarEvents(nextEvents);
        deleteCalendarEventFromStore(calEventId).catch(() =>
          enqueueAppSync({ kind: 'delete_calendar_event', id: calEventId })
        );
      }
    }

    showToast('Booking Updated', `Booking status changed to ${status.toUpperCase()}.`, 'info');
  };

  const updateBookingPayment = (
    id: string,
    paymentUpdates: {
      amountPaid?: number;
      balanceDue?: number;
      paymentStatus?: 'unpaid' | 'deposit_paid' | 'fully_paid' | 'overdue';
      paymentDueDate?: string;
      notes?: string;
      lastReminderSentAt?: string;
    }
  ) => {
    lastAppWriteAtRef.current = Date.now();
    const targetBooking = bookingsRef.current.find((b) => b.id === id);
    let updatedBookingData: Partial<Booking> = { ...paymentUpdates };

    if (targetBooking) {
      const total = targetBooking.estimatedTotal || 0;
      const newPaid = paymentUpdates.amountPaid !== undefined ? paymentUpdates.amountPaid : (targetBooking.amountPaid || 0);
      const computedBalance = paymentUpdates.balanceDue !== undefined ? paymentUpdates.balanceDue : Math.max(0, total - newPaid);

      let computedStatus = paymentUpdates.paymentStatus || targetBooking.paymentStatus || 'unpaid';
      if (!paymentUpdates.paymentStatus) {
        if (newPaid >= total && total > 0) {
          computedStatus = 'fully_paid';
        } else if (newPaid > 0) {
          computedStatus = 'deposit_paid';
        } else {
          computedStatus = 'unpaid';
        }
      }

      updatedBookingData = {
        ...paymentUpdates,
        amountPaid: newPaid,
        balanceDue: computedBalance,
        paymentStatus: computedStatus,
      };
    }

    const nextList = bookingsRef.current.map((b) => (b.id === id ? { ...b, ...updatedBookingData } : b));
    bookingsRef.current = nextList;
    setBookings(nextList);

    updateBookingInStore(id, updatedBookingData).catch(console.error);
    if (targetBooking) {
      logActivity(
        'booking_change',
        'PAYMENT_LEDGER_UPDATED',
        `Payment Updated: Ref #${targetBooking.referenceNumber}`,
        `Updated ledger for ${targetBooking.clientName}: Paid UGX ${(updatedBookingData.amountPaid || 0).toLocaleString()}, Balance UGX ${(updatedBookingData.balanceDue || 0).toLocaleString()}.`,
        {
          referenceNumber: targetBooking.referenceNumber,
          clientName: targetBooking.clientName,
          amountPaid: updatedBookingData.amountPaid,
          balanceDue: updatedBookingData.balanceDue,
          paymentStatus: updatedBookingData.paymentStatus,
        }
      );
    }
    showToast('Payment Record Updated', 'Client ledger and balance status updated successfully.', 'success');
  };

  const sendPaymentReminderEmail = (bookingId: string, customMessage?: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) {
      showToast('Booking Not Found', 'Could not locate client booking for email dispatch.', 'error');
      return;
    }

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const balance = booking.balanceDue !== undefined ? booking.balanceDue : (booking.estimatedTotal || 0) - (booking.amountPaid || 0);
    const targetEmail = booking.email || `${booking.clientName.toLowerCase().replace(/\s+/g, '')}@gmail.com`;

    // Update the booking's last reminder timestamp
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, lastReminderSentAt: timestamp } : b))
    );
    updateBookingInStore(bookingId, { lastReminderSentAt: timestamp }).catch(console.error);

    const emailData: EmailConfirmationData = {
      referenceNumber: booking.referenceNumber,
      clientName: booking.clientName,
      email: targetEmail,
      phone: booking.phone,
      eventType: booking.eventType,
      eventDate: booking.eventDate,
      location: booking.location,
      durationDays: booking.durationDays || 1,
      guestCount: booking.guestCount || 300,
      selectedServices: booking.selectedServices || [],
      customRequests: customMessage || `Official Payment Reminder: Pending Balance of UGX ${balance.toLocaleString()} for upcoming event on ${booking.eventDate}.`,
      createdAt: booking.createdAt || new Date().toISOString().split('T')[0],
    };

    setActiveEmailConfirmation(emailData);

    showToast(
      '📨 Payment Reminder Email Dispatched',
      `Invoice reminder for UGX ${balance.toLocaleString()} sent to ${targetEmail} (Ref #${booking.referenceNumber}).`,
      'success',
      booking.referenceNumber,
      'Preview Invoice',
      () => {
        setActiveEmailConfirmation(emailData);
        setIsEmailModalOpen(true);
      }
    );
  };

  const bulkSendPaymentReminders = (bookingIds: string[], customMessage?: string) => {
    if (!bookingIds || bookingIds.length === 0) return { sentCount: 0, totalBalance: 0 };
    
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const targetSet = new Set(bookingIds);
    let sentCount = 0;
    let totalBalance = 0;
    let firstEmailData: EmailConfirmationData | null = null;

    setBookings((prev) =>
      prev.map((b) => {
        if (targetSet.has(b.id)) {
          const balance = b.balanceDue !== undefined ? b.balanceDue : (b.estimatedTotal || 0) - (b.amountPaid || 0);
          if (balance > 0) {
            sentCount += 1;
            totalBalance += balance;

            if (!firstEmailData) {
              const targetEmail = b.email || `${b.clientName.toLowerCase().replace(/\s+/g, '')}@gmail.com`;
              firstEmailData = {
                referenceNumber: b.referenceNumber,
                clientName: b.clientName,
                email: targetEmail,
                phone: b.phone,
                eventType: b.eventType,
                eventDate: b.eventDate,
                location: b.location,
                durationDays: b.durationDays || 1,
                guestCount: b.guestCount || 300,
                selectedServices: b.selectedServices || [],
                customRequests: customMessage || `Bulk Payment Reminder: Outstanding balance UGX ${balance.toLocaleString()} for ${b.eventType.toUpperCase()} on ${b.eventDate}.`,
                createdAt: b.createdAt || new Date().toISOString().split('T')[0],
              };
            }

            updateBookingInStore(b.id, { lastReminderSentAt: timestamp }).catch(console.error);
            return { ...b, lastReminderSentAt: timestamp };
          }
        }
        return b;
      })
    );

    if (firstEmailData) {
      setActiveEmailConfirmation(firstEmailData);
    }

    showToast(
      '📨 Bulk Payment Reminders Dispatched',
      `Sent ${sentCount} reminder emails totaling UGX ${totalBalance.toLocaleString()} in pending client receivables.`,
      'success',
      undefined,
      firstEmailData ? 'Preview Sample' : undefined,
      firstEmailData ? () => {
        setActiveEmailConfirmation(firstEmailData!);
        setIsEmailModalOpen(true);
      } : undefined
    );

    return { sentCount, totalBalance };
  };

  const deleteBooking = (id: string) => {
    lastAppWriteAtRef.current = Date.now();
    const targetBooking = bookingsRef.current.find((b) => b.id === id);
    if (targetBooking) {
      logActivity(
        'deletion',
        'BOOKING_DELETED',
        `Booking Deleted: Ref #${targetBooking.referenceNumber}`,
        `Booking for ${targetBooking.clientName} (${targetBooking.eventDate}) was permanently deleted from the registry.`,
        {
          referenceNumber: targetBooking.referenceNumber,
          clientName: targetBooking.clientName,
          eventDate: targetBooking.eventDate,
        }
      );
    }
    const calEventId = `cal-evt-${id}`;
    const nextBookings = bookingsRef.current.filter((b) => b.id !== id);
    const nextEvents = calendarEventsRef.current.filter((e) => e.id !== calEventId && e.relatedBookingId !== id);
    bookingsRef.current = nextBookings;
    calendarEventsRef.current = nextEvents;
    setBookings(nextBookings);
    setCalendarEvents(nextEvents);
    deleteBookingFromStore(id).catch(() => enqueueAppSync({ kind: 'delete_booking', id }));
    deleteCalendarEventFromStore(calEventId).catch(() =>
      enqueueAppSync({ kind: 'delete_calendar_event', id: calEventId })
    );
    showToast('Booking Removed', 'The booking record and calendar schedule have been permanently deleted.', 'warning');
  };

  const bulkDeleteBookings = (bookingIds: string[]) => {
    if (!bookingIds || bookingIds.length === 0) return;
    lastAppWriteAtRef.current = Date.now();
    const targetSet = new Set(bookingIds);
    const calEventIdSet = new Set(bookingIds.map((id) => `cal-evt-${id}`));
    const deletedRefs = bookingsRef.current
      .filter((b) => targetSet.has(b.id))
      .map((b) => b.referenceNumber);

    const nextBookings = bookingsRef.current.filter((b) => !targetSet.has(b.id));
    const nextEvents = calendarEventsRef.current.filter(
      (e) => !calEventIdSet.has(e.id) && !(e.relatedBookingId && targetSet.has(e.relatedBookingId))
    );
    bookingsRef.current = nextBookings;
    calendarEventsRef.current = nextEvents;
    setBookings(nextBookings);
    setCalendarEvents(nextEvents);

    bulkDeleteBookingsFromStore(bookingIds).catch(() =>
      enqueueAppSync({ kind: 'bulk_delete_bookings', ids: bookingIds })
    );
    logActivity(
      'deletion',
      'BOOKINGS_BULK_DELETED',
      `Bulk Deleted ${bookingIds.length} Bookings`,
      `Removed ${bookingIds.length} booking records and associated calendar fixtures.`,
      { count: bookingIds.length, references: deletedRefs }
    );
    showToast('Bulk Deletion Complete', `Successfully removed ${bookingIds.length} booking records and calendar fixtures.`, 'warning');
  };

  const bulkUpdateBookingStatus = (bookingIds: string[], status: BookingStatus) => {
    if (!bookingIds || bookingIds.length === 0) return;
    lastAppWriteAtRef.current = Date.now();
    const targetSet = new Set(bookingIds);

    const nextBookings = bookingsRef.current.map((b) => (targetSet.has(b.id) ? { ...b, status } : b));
    bookingsRef.current = nextBookings;
    setBookings(nextBookings);

    bookingIds.forEach((bId) => {
      updateBookingInStore(bId, { status }).catch(console.error);
    });

    // Sync calendar fixtures
    if (status === 'confirmed') {
      const confirmedEvents: CalendarEvent[] = nextBookings
        .filter((b) => targetSet.has(b.id))
        .map((b) => ({
          id: `cal-evt-${b.id}`,
          title: `${b.eventType === 'wedding' ? 'Wedding' : b.eventType.toUpperCase()}: ${b.clientName}`,
          eventType: b.eventType,
          startDate: b.eventDate,
          endDate: b.endDate || b.eventDate,
          location: b.location || 'Client Venue',
          status: 'booked',
          servicesSummary: b.selectedServices.map(
            (sId) => services.find((s) => s.id === sId)?.title || sId
          ),
          clientName: b.clientName,
          guestCount: b.guestCount,
        }));

      const nextEvents = [
        ...calendarEventsRef.current.filter((e) => !targetSet.has(e.id.replace('cal-evt-', ''))),
        ...confirmedEvents,
      ];
      calendarEventsRef.current = nextEvents;
      setCalendarEvents(nextEvents);
      confirmedEvents.forEach((evt) => saveCalendarEventToStore(evt).catch(console.error));
    } else if (status === 'cancelled' || status === 'pending') {
      const calEventIdSet = new Set(bookingIds.map((id) => `cal-evt-${id}`));
      const nextEvents = calendarEventsRef.current.filter((e) => !calEventIdSet.has(e.id));
      calendarEventsRef.current = nextEvents;
      setCalendarEvents(nextEvents);
      Array.from(calEventIdSet).forEach((cId) =>
        deleteCalendarEventFromStore(cId).catch(() =>
          enqueueAppSync({ kind: 'delete_calendar_event', id: cId })
        )
      );
    }

    logActivity(
      'booking_change',
      'BOOKINGS_BULK_STATUS_UPDATED',
      `Bulk Status Update (${bookingIds.length} Bookings → ${status.toUpperCase()})`,
      `Updated ${bookingIds.length} booking statuses to '${status}'.`,
      { count: bookingIds.length, newValue: status }
    );

    showToast('Bulk Status Updated', `Updated ${bookingIds.length} bookings to status: ${status.toUpperCase()}.`, 'info');
  };

  // Callback Requests Handlers
  const addCallbackRequest = (reqData: Omit<CallbackRequest, 'id' | 'createdAt' | 'status'>): CallbackRequest => {
    if (!isAdminLoggedIn) {
      const rateCheck = checkCallbackRateLimit(false);
      if (!rateCheck.allowed) {
        showToast(
          'Request Limit Active',
          rateCheck.message || `Please wait ${rateCheck.remainingSeconds}s before submitting another callback.`,
          'warning'
        );
        return {
          ...reqData,
          id: `cb-rate-limited`,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
      }

      const signature = `${reqData.clientName}_${reqData.phone}`;
      if (isDuplicatePayload('callback', signature, 30)) {
        showToast('Already Requested', 'Your callback was already submitted. Our team will contact you shortly!', 'info');
        return {
          ...reqData,
          id: `cb-duplicate`,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
      }
    }

    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().slice(0, 5);
    const newReq: CallbackRequest = {
      ...reqData,
      id: `cb-${Date.now()}`,
      status: 'pending',
      createdAt: `${dateStr} ${timeStr}`,
    };

    setCallbackRequests((prev) => [newReq, ...prev]);
    if (!isAdminLoggedIn) {
      recordCallbackSubmission();
    }
    saveCallbackRequestToStore(newReq).catch(console.error);
    logActivity(
      'booking_change',
      'CALLBACK_REQUESTED',
      `Callback Requested: ${newReq.clientName}`,
      `Client ${newReq.clientName} (${newReq.phone}) requested a callback regarding ${newReq.eventInterest || 'event logistics'}.`,
      {
        clientName: newReq.clientName,
        phone: newReq.phone,
        interest: newReq.eventInterest
      }
    );
    if (isAdminLoggedIn) {
      triggerAdminLiveNotification({
        category: 'callback',
        title: '📞 New Callback Request!',
        message: `${newReq.clientName} (${newReq.phone}) requested a callback regarding ${newReq.eventInterest || 'event logistics'}.`,
        priority: 'urgent',
        callback: newReq,
        actionType: 'call_client',
        source: 'manual'
      });
    }
    showToast(
      'Callback Request Dispatched',
      'Your request has been routed directly to the SBL Admin Dispatch queue.',
      'success'
    );
    return newReq;
  };

  const updateCallbackStatus = (id: string, status: 'pending' | 'called' | 'converted' | 'dismissed') => {
    lastAppWriteAtRef.current = Date.now();
    const target = callbackRequestsRef.current.find((cb) => cb.id === id);
    const nextList = callbackRequestsRef.current.map((cb) => (cb.id === id ? { ...cb, status } : cb));
    callbackRequestsRef.current = nextList;
    setCallbackRequests(nextList);
    updateCallbackRequestInStore(id, { status }).catch(console.error);
    logActivity(
      'booking_change',
      'CALLBACK_STATUS_UPDATED',
      `Callback Status Updated: ${target?.clientName || id}`,
      `Marked callback request for ${target?.clientName || id} as '${status}'.`,
      { callbackId: id, clientName: target?.clientName, newValue: status }
    );
    showToast('Callback Updated', `Status changed to ${status.toUpperCase()}.`, 'info');
  };

  const deleteCallbackRequest = (id: string) => {
    lastAppWriteAtRef.current = Date.now();
    const target = callbackRequestsRef.current.find((cb) => cb.id === id);
    const nextList = callbackRequestsRef.current.filter((cb) => cb.id !== id);
    callbackRequestsRef.current = nextList;
    setCallbackRequests(nextList);
    deleteCallbackRequestFromStore(id).catch(() => enqueueAppSync({ kind: 'delete_callback', id }));
    logActivity(
      'deletion',
      'CALLBACK_DELETED',
      `Callback Deleted: ${target?.clientName || id}`,
      `Removed callback request entry for ${target?.clientName || id}.`,
      { callbackId: id, clientName: target?.clientName }
    );
    showToast('Callback Removed', 'Callback request entry permanently deleted.', 'info');
  };

  const addCalendarEvent = (eventData: Omit<CalendarEvent, 'id'>) => {
    lastAppWriteAtRef.current = Date.now();
    const newEvt: CalendarEvent = {
      ...eventData,
      id: `evt-${Date.now()}`,
    };
    const nextList = [...calendarEventsRef.current, newEvt];
    calendarEventsRef.current = nextList;
    setCalendarEvents(nextList);
    saveCalendarEventToStore(newEvt).catch(console.error);
    logActivity(
      'settings_update',
      'CALENDAR_EVENT_ADDED',
      `Schedule Slot Added: ${newEvt.title}`,
      `Added schedule slot (${newEvt.startDate}) at ${newEvt.location}.`,
      { eventId: newEvt.id, startDate: newEvt.startDate, location: newEvt.location }
    );
    showToast('Calendar Updated', `Added "${newEvt.title}" to live event schedule.`, 'success');
  };

  const updateCalendarEvent = (id: string, updates: Partial<CalendarEvent>) => {
    lastAppWriteAtRef.current = Date.now();
    const existing = calendarEventsRef.current.find((e) => e.id === id);
    if (!existing) return;
    const updated = { ...existing, ...updates };
    const nextList = calendarEventsRef.current.map((e) => (e.id === id ? updated : e));
    calendarEventsRef.current = nextList;
    setCalendarEvents(nextList);
    saveCalendarEventToStore(updated).catch(console.error);
    logActivity(
      'settings_update',
      'CALENDAR_EVENT_UPDATED',
      `Schedule Slot Edited: ${updates.title || existing.title || id}`,
      `Modified calendar schedule entry ${id}.`,
      { eventId: id }
    );
    showToast('Schedule Updated', 'Calendar event details saved and live across the site.', 'success');
  };

  const deleteCalendarEvent = (id: string) => {
    lastAppWriteAtRef.current = Date.now();
    const existing = calendarEventsRef.current.find((e) => e.id === id);
    const nextList = calendarEventsRef.current.filter((e) => e.id !== id);
    calendarEventsRef.current = nextList;
    setCalendarEvents(nextList);
    deleteCalendarEventFromStore(id).catch(() => enqueueAppSync({ kind: 'delete_calendar_event', id }));
    logActivity(
      'deletion',
      'CALENDAR_EVENT_DELETED',
      `Schedule Slot Deleted: ${existing?.title || id}`,
      `Removed calendar slot "${existing?.title || id}" (${existing?.startDate || ''}).`,
      { eventId: id }
    );
    showToast('Schedule Updated', 'Calendar event removed live.', 'info');
  };

  const addTestimonial = (testData: Omit<Testimonial, 'id' | 'date' | 'approved' | 'verified'>) => {
    lastAppWriteAtRef.current = Date.now();
    const newTestimonial: Testimonial = {
      ...testData,
      id: `test-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      approved: false, // Requires admin approval
      verified: true,
    };
    const nextList = [newTestimonial, ...testimonialsRef.current];
    testimonialsRef.current = nextList;
    setTestimonials(nextList);
    saveTestimonialToStore(newTestimonial).catch(console.error);
    logActivity(
      'settings_update',
      'REVIEW_SUBMITTED',
      `New Review: ${newTestimonial.author} (${newTestimonial.rating}★)`,
      `Client submitted feedback: "${newTestimonial.content.slice(0, 80)}"`,
      {
        author: newTestimonial.author,
        rating: newTestimonial.rating,
        event: newTestimonial.companyOrEvent
      }
    );
    if (isAdminLoggedIn) {
      triggerAdminLiveNotification({
        category: 'review',
        title: '⭐ New Client Review Submitted!',
        message: `${newTestimonial.author} gave ${newTestimonial.rating}★: "${newTestimonial.content.slice(0, 60)}..."`,
        priority: 'high',
        testimonial: newTestimonial,
        actionType: 'approve_review',
        source: 'manual'
      });
    }
    showToast('Thank You!', 'Your review has been submitted for verification.', 'success');
  };

  const approveTestimonial = (id: string) => {
    lastAppWriteAtRef.current = Date.now();
    const target = testimonialsRef.current.find((t) => t.id === id);
    if (!target) return;
    const approvedTest: Testimonial = { ...target, approved: true };
    const nextList = testimonialsRef.current.map((t) => (t.id === id ? approvedTest : t));
    testimonialsRef.current = nextList;
    setTestimonials(nextList);
    saveTestimonialToStore(approvedTest).catch(console.error);
    logActivity(
      'admin_action',
      'REVIEW_APPROVED',
      `Review Approved: ${target.author}`,
      `Review by ${target.author} (${target.rating}★) was approved and published to public site.`,
      { reviewId: id, author: target.author }
    );
    showToast('Review Published', 'Testimonial is now live across the public website.', 'success');
  };

  const deleteTestimonial = (id: string) => {
    lastAppWriteAtRef.current = Date.now();
    const target = testimonialsRef.current.find((t) => t.id === id);
    const nextList = testimonialsRef.current.filter((t) => t.id !== id);
    testimonialsRef.current = nextList;
    setTestimonials(nextList);
    deleteTestimonialFromStore(id).catch(() => enqueueAppSync({ kind: 'delete_testimonial', id }));
    logActivity(
      'deletion',
      'REVIEW_DELETED',
      `Review Deleted: ${target?.author || id}`,
      `Deleted testimonial from ${target?.author || id}.`,
      { reviewId: id, author: target?.author }
    );
    showToast('Review Deleted', 'Testimonial removed live.', 'info');
  };

  const addAdminTestimonial = (testData: Omit<Testimonial, 'id' | 'date'>): Testimonial => {
    lastAppWriteAtRef.current = Date.now();
    const newTest: Testimonial = {
      ...testData,
      id: `test-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      approved: testData.approved !== undefined ? testData.approved : true,
      verified: testData.verified !== undefined ? testData.verified : true,
    };
    const nextList = [newTest, ...testimonialsRef.current];
    testimonialsRef.current = nextList;
    setTestimonials(nextList);
    saveTestimonialToStore(newTest).catch(console.error);
    logActivity(
      'admin_action',
      'REVIEW_ADDED',
      `Admin Added Review: ${newTest.author}`,
      `Added testimonial entry for ${newTest.author} (${newTest.rating}★).`,
      { reviewId: newTest.id, author: newTest.author }
    );
    showToast('Review Added', `Testimonial from ${newTest.author} saved live.`, 'success');
    return newTest;
  };

  const updateTestimonial = (id: string, updates: Partial<Testimonial>) => {
    lastAppWriteAtRef.current = Date.now();
    const target = testimonialsRef.current.find((t) => t.id === id);
    if (!target) return;
    const updated: Testimonial = { ...target, ...updates };
    const nextList = testimonialsRef.current.map((t) => (t.id === id ? updated : t));
    testimonialsRef.current = nextList;
    setTestimonials(nextList);
    saveTestimonialToStore(updated).catch(console.error);
    logActivity(
      'admin_action',
      'REVIEW_UPDATED',
      `Review Updated: ${updates.author || target.author || id}`,
      `Edited testimonial details (${id}).`,
      { reviewId: id }
    );
    showToast('Review Updated', 'Testimonial updated across the public website.', 'success');
  };

  const updateInventoryQuantity = (id: string, total: number, available: number, dailyRate?: number) => {
    lastAppWriteAtRef.current = Date.now();
    const target = inventoryRef.current.find((i) => i.id === id);
    if (!target) return;
    const updated: InventoryItem = {
      ...target,
      totalQuantity: total,
      availableQuantity: available,
      dailyRate: dailyRate !== undefined ? dailyRate : target.dailyRate,
    };
    const nextList = inventoryRef.current.map((item) => (item.id === id ? updated : item));
    inventoryRef.current = nextList;
    setInventory(nextList);
    saveInventoryItemToStore(updated).catch(console.error);
    logActivity(
      'inventory_change',
      'INVENTORY_STOCK_UPDATED',
      `Inventory Edited: ${target.name || id}`,
      `Updated stock to ${available}/${total}${dailyRate !== undefined ? ` • Rate UGX ${dailyRate.toLocaleString()}` : ''}.`,
      { itemId: id, totalQuantity: total, availableQuantity: available, dailyRate }
    );
    showToast('Inventory Updated', 'Stock count updated live for all visitors.', 'success');
  };

  const addInventoryItem = (itemData: Omit<InventoryItem, 'id'>): InventoryItem => {
    lastAppWriteAtRef.current = Date.now();
    const newItem: InventoryItem = {
      ...itemData,
      id: `inv-${Date.now()}`,
    };
    const nextList = [newItem, ...inventoryRef.current];
    inventoryRef.current = nextList;
    setInventory(nextList);
    saveInventoryItemToStore(newItem).catch(console.error);
    logActivity(
      'inventory_change',
      'INVENTORY_ADDED',
      `New Equipment Added: ${newItem.name}`,
      `Added ${newItem.name} (${newItem.category}) with initial stock of ${newItem.totalQuantity}.`,
      { itemId: newItem.id, name: newItem.name }
    );
    showToast('Equipment Added', `${newItem.name} added to live warehouse inventory.`, 'success');
    return newItem;
  };

  const updateInventoryItem = (id: string, updates: Partial<InventoryItem>) => {
    lastAppWriteAtRef.current = Date.now();
    const target = inventoryRef.current.find((item) => item.id === id);
    if (!target) return;
    const updated: InventoryItem = { ...target, ...updates };
    const nextList = inventoryRef.current.map((item) => (item.id === id ? updated : item));
    inventoryRef.current = nextList;
    setInventory(nextList);
    saveInventoryItemToStore(updated).catch(console.error);
    logActivity(
      'inventory_change',
      'INVENTORY_UPDATED',
      `Inventory Updated: ${updates.name || target.name || id}`,
      `Modified specifications/stock for equipment ID ${id}.`,
      { itemId: id, updates }
    );
    showToast('Equipment Saved', 'Equipment details updated live across the site.', 'success');
  };

  const deleteInventoryItem = (id: string) => {
    lastAppWriteAtRef.current = Date.now();
    const item = inventoryRef.current.find((i) => i.id === id);
    const nextList = inventoryRef.current.filter((i) => i.id !== id);
    inventoryRef.current = nextList;
    setInventory(nextList);
    deleteInventoryItemFromStore(id).catch(() => enqueueAppSync({ kind: 'delete_inventory', id }));
    logActivity(
      'deletion',
      'INVENTORY_DELETED',
      `Equipment Removed: ${item?.name || id}`,
      `Equipment ${item?.name || id} permanently removed from inventory records.`,
      { itemId: id }
    );
    showToast('Equipment Removed', 'Item removed from live inventory records.', 'info');
  };

  // Events Done & Gallery Handlers (Guaranteed Firestore Persistence & Portability)
  const addGalleryItem = (itemData: Omit<GalleryItem, 'id'>): GalleryItem => {
    const newItem: GalleryItem = {
      ...itemData,
      id: `gal-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    contentSync.addGalleryItem(newItem).catch(console.error);
    logActivity(
      'service_change',
      'GALLERY_ITEM_ADDED',
      `Event Showcase Posted: ${itemData.title}`,
      `Published "${itemData.title}" (${itemData.location || 'Event Venue'}) to Events Done gallery.`,
      { galleryId: newItem.id, title: itemData.title }
    );
    showToast('Event Done Posted', `"${itemData.title}" added & live synced across the site.`, 'success');
    return newItem;
  };

  const updateGalleryItem = (id: string, updates: Partial<GalleryItem>) => {
    contentSync.updateGalleryItem(id, updates).catch(console.error);
    logActivity(
      'service_change',
      'GALLERY_ITEM_UPDATED',
      `Event Showcase Edited: ${updates.title || id}`,
      `Modified gallery showcase item ${id}.`,
      { galleryId: id }
    );
    showToast('Gallery Updated', 'Event showcase details live synced across the site.', 'success');
  };

  const deleteGalleryItem = (id: string) => {
    const target = galleryItems.find((g) => g.id === id);
    contentSync.deleteGalleryItem(id).catch(console.error);
    logActivity(
      'deletion',
      'GALLERY_ITEM_DELETED',
      `Event Showcase Deleted: ${target?.title || id}`,
      `Deleted gallery showcase "${target?.title || id}" from public showcase.`,
      { galleryId: id }
    );
    showToast('Event Removed', 'Event showcase deleted across all visitor views.', 'info');
  };

  const resetGalleryToDefault = () => {
    contentSync.resetGalleryToDefault().catch(console.error);
    logActivity(
      'settings_update',
      'GALLERY_RESET_DEFAULT',
      'Gallery Reset to Defaults',
      'Restored default event showcase items.'
    );
    showToast('Gallery Restored', 'Event showcase portfolio cleared in cloud.', 'info');
  };

  // Service Media & Info Handlers (Guaranteed Firestore Persistence & Portability)
  const addService = (serviceData: Omit<Service, 'id'>): Service => {
    const newService: Service = {
      ...serviceData,
      id: `srv-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    };
    contentSync.addService(newService).catch(console.error);
    logActivity(
      'service_change',
      'SERVICE_CREATED',
      `Service Created: ${serviceData.title}`,
      `Added new service "${serviceData.title}" in category ${serviceData.category}.`,
      { serviceId: newService.id, title: serviceData.title }
    );
    showToast('Service Created', `Service "${serviceData.title}" created & live across the site.`, 'success');
    return newService;
  };

  const updateService = (id: string, updates: Partial<Service>) => {
    const target = services.find((s) => s.id === id);
    contentSync.updateService(id, updates).catch(console.error);
    logActivity(
      'service_change',
      'SERVICE_UPDATED',
      `Service Edited: ${updates.title || target?.title || id}`,
      `Updated service catalog details or pricing for "${updates.title || target?.title || id}".`,
      { serviceId: id }
    );
    showToast('Service Updated', 'Service details and media saved live across the site.', 'success');
  };

  const deleteService = (id: string) => {
    const srv = services.find((s) => s.id === id);
    contentSync.deleteService(id).catch(console.error);
    logActivity(
      'deletion',
      'SERVICE_DELETED',
      `Service Deleted: ${srv?.title || id}`,
      `Permanently deleted service "${srv?.title || id}" from catalog.`,
      { serviceId: id }
    );
    showToast('Service Deleted', `Service "${srv?.title || id}" deleted live for all visitors.`, 'info');
  };

  const addServiceImage = (serviceId: string, imageUrl: string) => {
    if (!imageUrl.trim()) return;
    contentSync.addServiceImage(serviceId, imageUrl).catch(console.error);
    logActivity(
      'service_change',
      'SERVICE_IMAGE_ADDED',
      `Service Image Added`,
      `Attached new gallery photo to service ${serviceId}.`,
      { serviceId }
    );
    showToast('Picture Added', 'New image attached and live synced across the site.', 'success');
  };

  const removeServiceImage = (serviceId: string, imageIndex: number) => {
    contentSync.removeServiceImage(serviceId, imageIndex).catch(console.error);
    logActivity(
      'deletion',
      'SERVICE_IMAGE_REMOVED',
      `Service Image Deleted`,
      `Removed gallery photo #${imageIndex + 1} from service ${serviceId}.`,
      { serviceId, imageIndex }
    );
    showToast('Picture Removed', 'Image deleted from cloud and visitor views.', 'info');
  };

  const setServiceCoverImage = (serviceId: string, imageUrl: string) => {
    if (!imageUrl.trim()) return;
    contentSync.setServiceCoverImage(serviceId, imageUrl).catch(console.error);
    logActivity(
      'service_change',
      'SERVICE_COVER_UPDATED',
      `Service Cover Photo Changed`,
      `Updated primary display image for service ${serviceId}.`,
      { serviceId }
    );
    showToast('Cover Image Updated', 'Main service display photo live across the site.', 'success');
  };

  const addServiceVideo = (
    serviceId: string, 
    video: { title: string; url: string; platform?: 'tiktok' | 'youtube' | 'mp4' | 'other' }
  ) => {
    if (!video.url.trim()) return;
    contentSync.addServiceVideo(serviceId, video).catch(console.error);
    logActivity(
      'service_change',
      'SERVICE_VIDEO_ADDED',
      `Service Video Added: ${video.title}`,
      `Attached video "${video.title}" to service ${serviceId}.`,
      { serviceId, videoTitle: video.title }
    );
    showToast('Video Added', 'Service video link saved & live across the site.', 'success');
  };

  const removeServiceVideo = (serviceId: string, videoId: string) => {
    contentSync.removeServiceVideo(serviceId, videoId).catch(console.error);
    logActivity(
      'deletion',
      'SERVICE_VIDEO_REMOVED',
      `Service Video Deleted`,
      `Removed video ${videoId} from service ${serviceId}.`,
      { serviceId, videoId }
    );
    showToast('Video Removed', 'Video link deleted live.', 'info');
  };

  const resetServicesToDefault = () => {
    contentSync.resetServicesToDefault().catch(console.error);
    logActivity(
      'settings_update',
      'SERVICES_RESET_DEFAULT',
      'Service Catalog Reset to Defaults',
      'Restored default service listings.'
    );
    showToast('Services Cleared', 'Service catalogue cleared in cloud.', 'info');
  };

  // Event Categories Management handlers
  const addEventCategory = (categoryData: Omit<EventCategoryItem, 'id' | 'createdAt'>): EventCategoryItem => {
    lastAppWriteAtRef.current = Date.now();
    const slug = categoryData.slug
      ? categoryData.slug.toLowerCase().replace(/[^a-z0-9_-]/g, '_')
      : categoryData.name.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    
    const newCategory: EventCategoryItem = {
      ...categoryData,
      id: `cat-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      slug,
      order: eventCategoriesRef.current.length + 1,
      createdAt: new Date().toISOString().split('T')[0],
      active: categoryData.active ?? true,
      recommendedServices: categoryData.recommendedServices || [],
      rentalChecklist: categoryData.rentalChecklist || [],
    };

    const nextList = [...eventCategoriesRef.current, newCategory];
    eventCategoriesRef.current = nextList;
    setEventCategories(nextList);
    saveEventCategoryToStore(newCategory).catch(console.error);
    logActivity(
      'settings_update',
      'CATEGORY_CREATED',
      `Event Category Created: ${newCategory.name}`,
      `Created category "${newCategory.name}" (${newCategory.slug}).`,
      { categoryId: newCategory.id, slug: newCategory.slug }
    );
    showToast('Category Created', `Event category "${newCategory.name}" is now live across the site.`, 'success');
    return newCategory;
  };

  const updateEventCategory = (id: string, updates: Partial<EventCategoryItem>) => {
    lastAppWriteAtRef.current = Date.now();
    const target = eventCategoriesRef.current.find((cat) => cat.id === id);
    if (!target) return;
    const updated: EventCategoryItem = { ...target, ...updates };
    const nextList = eventCategoriesRef.current.map((cat) => (cat.id === id ? updated : cat));
    eventCategoriesRef.current = nextList;
    setEventCategories(nextList);
    saveEventCategoryToStore(updated).catch(console.error);
    logActivity(
      'settings_update',
      'CATEGORY_UPDATED',
      `Event Category Edited: ${updates.name || target.name || id}`,
      `Modified event category ${id}.`,
      { categoryId: id }
    );
    showToast('Category Updated', 'Event category details saved live.', 'success');
  };

  const deleteEventCategory = (id: string) => {
    lastAppWriteAtRef.current = Date.now();
    const target = eventCategoriesRef.current.find((c) => c.id === id);
    const nextList = eventCategoriesRef.current.filter((cat) => cat.id !== id);
    eventCategoriesRef.current = nextList;
    setEventCategories(nextList);
    deleteEventCategoryFromStore(id).catch(() => enqueueAppSync({ kind: 'delete_category', id }));
    logActivity(
      'deletion',
      'CATEGORY_DELETED',
      `Event Category Deleted: ${target?.name || id}`,
      `Removed event category "${target?.name || id}".`,
      { categoryId: id }
    );
    showToast('Category Deleted', 'Event category removed live from catalog.', 'info');
  };

  const toggleEventCategoryStatus = (id: string) => {
    lastAppWriteAtRef.current = Date.now();
    const target = eventCategoriesRef.current.find((cat) => cat.id === id);
    if (!target) return;
    const nextActive = !target.active;
    const updated: EventCategoryItem = { ...target, active: nextActive };
    const nextList = eventCategoriesRef.current.map((cat) => (cat.id === id ? updated : cat));
    eventCategoriesRef.current = nextList;
    setEventCategories(nextList);
    saveEventCategoryToStore(updated).catch(console.error);
    logActivity(
      'settings_update',
      'CATEGORY_STATUS_TOGGLED',
      `Category ${nextActive ? 'Activated' : 'Hidden'}: ${target.name}`,
      `Set visibility of "${target.name}" to ${nextActive ? 'Active' : 'Hidden'}.`,
      { categoryId: id, newValue: nextActive }
    );
    showToast(
      nextActive ? 'Category Activated' : 'Category Deactivated',
      `"${target.name}" is now ${nextActive ? 'visible' : 'hidden'} in live booking options.`,
      'info'
    );
  };

  const reorderEventCategories = (categories: EventCategoryItem[]) => {
    lastAppWriteAtRef.current = Date.now();
    eventCategoriesRef.current = categories;
    setEventCategories(categories);
    categories.forEach((cat) => saveEventCategoryToStore(cat).catch(console.error));
    showToast('Order Saved', 'Category display order updated live.', 'info');
  };

  const resetEventCategoriesToDefault = () => {
    lastAppWriteAtRef.current = Date.now();
    const existingIds = eventCategoriesRef.current.map((c) => c.id);
    eventCategoriesRef.current = [];
    setEventCategories([]);
    setLocalItem(STORAGE_KEYS.CATEGORIES, []);
    existingIds.forEach((catId) =>
      deleteEventCategoryFromStore(catId).catch(() => enqueueAppSync({ kind: 'delete_category', id: catId }))
    );
    logActivity(
      'deletion',
      'CATEGORIES_CLEARED',
      'Event Categories Cleared',
      'Cleared all event categories so new custom categories can be added.'
    );
    showToast('Categories Cleared', 'All event categories have been permanently cleared.', 'info');
  };

  const wipeAllWorkspaceData = async (): Promise<void> => {
    lastAppWriteAtRef.current = Date.now();
    try {
      await wipeAllWorkspaceDataFromFirestore();
    } catch (err) {
      console.error('[AppContext] Firestore wipe warning:', err);
    }
    clearWorkspaceLocalCache();
    bookingsRef.current = [];
    calendarEventsRef.current = [];
    testimonialsRef.current = [];
    inventoryRef.current = [];
    callbackRequestsRef.current = [];
    eventCategoriesRef.current = [];
    announcementRef.current = INITIAL_ANNOUNCEMENT;
    setBookings([]);
    setCalendarEvents([]);
    setTestimonials([]);
    setInventory([]);
    setCallbackRequests([]);
    setEventCategories([]);
    setActivityLogs([]);
    setAnnouncement(INITIAL_ANNOUNCEMENT);
    contentSync.clearAllContentState();
    showToast(
      'Workspace Cleared',
      'All business records removed across the site. Your Major Admin login stays active.',
      'success'
    );
  };

  const openBookingModal = (prefill?: BookingPrefill) => {
    if (prefill) {
      setBookingPrefill(prefill);
    } else {
      setBookingPrefill(null);
    }
    setIsBookingModalOpen(false);
    setCurrentPage('booking');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('sbl:scroll-reset'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setBookingPrefill(null);
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        services,
        addService,
        updateService,
        deleteService,
        addServiceImage,
        removeServiceImage,
        setServiceCoverImage,
        addServiceVideo,
        removeServiceVideo,
        resetServicesToDefault,
        bookings,
        calendarEvents,
        testimonials,
        inventory,
        galleryItems,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        resetGalleryToDefault,
        eventCategories,
        addEventCategory,
        updateEventCategory,
        deleteEventCategory,
        toggleEventCategoryStatus,
        reorderEventCategories,
        resetEventCategoriesToDefault,
        callbackRequests,
        bufferDaysBefore,
        bufferDaysAfter,
        setBufferDaysBefore,
        setBufferDaysAfter,
        adminUsers,
        currentAdminUser,
        isAdminLoggedIn,
        verifyAdminCredentials,
        completeAdminOtpLogin,
        loginAdmin,
        logoutAdmin,
        changeAdminPassword,
        addAdminUser,
        updateAdminUser,
        deleteAdminUser,
        toggleAdminUserStatus,
        addBooking,
        updateBooking,
        updateBookingStatus,
        updateBookingPayment,
        sendPaymentReminderEmail,
        bulkSendPaymentReminders,
        deleteBooking,
        bulkDeleteBookings,
        bulkUpdateBookingStatus,
        addCallbackRequest,
        updateCallbackStatus,
        deleteCallbackRequest,
        addCalendarEvent,
        updateCalendarEvent,
        deleteCalendarEvent,
        addTestimonial,
        addAdminTestimonial,
        updateTestimonial,
        approveTestimonial,
        deleteTestimonial,
        updateInventoryQuantity,
        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        isBookingModalOpen,
        openBookingModal,
        closeBookingModal,
        bookingPrefill,
        isSplashScreenOpen,
        openSplashScreen,
        closeSplashScreen,
        announcement,
        updateAnnouncement,
        clearAnnouncement,
        resetAnnouncementToDefault,
        isSearchOpen,
        openSearch,
        closeSearch,
        toggleSearch,
        isShortcutsOpen,
        openShortcuts,
        closeShortcuts,
        toggleShortcuts,
        isEmailModalOpen,
        activeEmailConfirmation,
        openEmailModal,
        closeEmailModal,
        triggerMockEmailConfirmation,
        toasts,
        showToast,
        removeToast,
        cardEditorItem,
        openCardEditor,
        closeCardEditor,
        isBookingsLoading,
        fastSync,
        simulateFirestoreFetch,
        adminBookingAlerts,
        dismissAdminAlert,
        clearAllAdminAlerts,
        triggerQuickBookingAlert,
        triggerAdminLiveNotification,
        activityLogs,
        isActivityLogsLoading,
        refreshActivityLogs,
        logActivity,
        deleteActivityLog,
        clearAllActivityLogs,
        // Live Cloud Firestore Content Synchronization Telemetry
        syncStatus: contentSync.syncStatus,
        isSyncing: contentSync.isSyncing,
        lastSyncedAt: contentSync.lastSyncedAt,
        syncError: contentSync.syncError,
        isCloudConnected: contentSync.isCloudConnected,
        pendingSyncCount: contentSync.pendingSyncCount,
        forceRefreshFromCloud: contentSync.forceRefreshFromCloud,
        retryPendingSync: contentSync.retryPendingSync,
        wipeAllWorkspaceData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
