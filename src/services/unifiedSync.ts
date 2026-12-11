import { 
  CalendarEvent, 
  Booking, 
  Service, 
  GalleryItem, 
  EventCategoryItem, 
  CallbackRequest, 
  Testimonial, 
  InventoryItem,
  SiteAnnouncement,
  ActivityLog,
  VideoReel,
  TikTokSectionConfig
} from '../types';

import {
  saveCalendarEventToStore,
  deleteCalendarEventFromStore,
  saveBookingToStore,
  updateBookingInStore,
  deleteBookingFromStore,
  bulkDeleteBookingsFromStore,
  saveServiceToStore,
  deleteServiceFromStore,
  saveGalleryItemToStore,
  deleteGalleryItemFromStore,
  saveEventCategoryToStore,
  deleteEventCategoryFromStore,
  saveCallbackRequestToStore,
  updateCallbackRequestInStore,
  deleteCallbackRequestFromStore,
  saveTestimonialToStore,
  deleteTestimonialFromStore,
  saveInventoryItemToStore,
  deleteInventoryItemFromStore,
  saveSiteSettingsToStore,
  saveActivityLogToStore,
  deleteActivityLogFromStore,
  clearAllActivityLogsFromStore,
  saveVideoReelToStore,
  deleteVideoReelFromStore,
  saveTikTokConfigToStore,
  getVideoReelsFromStore,
  getTikTokConfigFromStore,
  subscribeToLocalStore,
  STORAGE_KEYS,
  setLocalItem,
  clearWorkspaceLocalCache
} from './localStorageSync';

import {
  saveCalendarEventToFirestore,
  deleteCalendarEventFromFirestore,
  saveBookingToFirestore,
  updateBookingInFirestore,
  deleteBookingFromFirestore,
  bulkDeleteBookingsFromFirestore,
  saveServiceToFirestore,
  deleteServiceFromFirestore,
  saveGalleryItemToFirestore,
  deleteGalleryItemFromFirestore,
  saveEventCategoryToFirestore,
  deleteEventCategoryFromFirestore,
  saveCallbackRequestToFirestore,
  updateCallbackRequestInFirestore,
  deleteCallbackRequestFromFirestore,
  saveTestimonialToFirestore,
  deleteTestimonialFromFirestore,
  saveInventoryItemToFirestore,
  deleteInventoryItemFromFirestore,
  saveSiteSettingsToFirestore,
  saveActivityLogToFirestore,
  deleteActivityLogFromFirestore,
  clearAllActivityLogsFromFirestore,
  saveVideoReelToFirestore,
  deleteVideoReelFromFirestore,
  saveTikTokConfigToFirestore,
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
  subscribeToVideoReels,
  subscribeToTikTokConfig,
  seedInitialDataIfEmpty as seedFirestoreIfEmpty,
  runOneTimeLegacyCleanup,
  wipeAllWorkspaceDataFromFirestore
} from './firestoreSync';

// Re-export subscriptions and keys
export {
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
  subscribeToVideoReels,
  subscribeToTikTokConfig,
  getVideoReelsFromStore,
  getTikTokConfigFromStore,
  seedFirestoreIfEmpty,
  runOneTimeLegacyCleanup,
  wipeAllWorkspaceDataFromFirestore
};

const syncPair = async (localOp: Promise<any>, cloudOp: Promise<any>): Promise<void> => {
  await localOp.catch(console.warn);
  await cloudOp;
};

// 1. Services
export const syncSaveService = async (service: Service): Promise<void> => {
  await syncPair(saveServiceToStore(service), saveServiceToFirestore(service));
};

export const syncDeleteService = async (id: string): Promise<void> => {
  await syncPair(deleteServiceFromStore(id), deleteServiceFromFirestore(id));
};

// 2. Gallery Showcase
export const syncSaveGalleryItem = async (item: GalleryItem): Promise<void> => {
  await syncPair(saveGalleryItemToStore(item), saveGalleryItemToFirestore(item));
};

export const syncDeleteGalleryItem = async (id: string): Promise<void> => {
  await syncPair(deleteGalleryItemFromStore(id), deleteGalleryItemFromFirestore(id));
};

// 3. Event Categories
export const syncSaveEventCategory = async (category: EventCategoryItem): Promise<void> => {
  await syncPair(saveEventCategoryToStore(category), saveEventCategoryToFirestore(category));
};

export const syncDeleteEventCategory = async (id: string): Promise<void> => {
  await syncPair(deleteEventCategoryFromStore(id), deleteEventCategoryFromFirestore(id));
};

// 4. Inventory Items
export const syncSaveInventoryItem = async (item: InventoryItem): Promise<void> => {
  await syncPair(saveInventoryItemToStore(item), saveInventoryItemToFirestore(item));
};

export const syncDeleteInventoryItem = async (id: string): Promise<void> => {
  await syncPair(deleteInventoryItemFromStore(id), deleteInventoryItemFromFirestore(id));
};

// 5. Bookings
export const syncSaveBooking = async (booking: Booking): Promise<void> => {
  await syncPair(saveBookingToStore(booking), saveBookingToFirestore(booking));
};

export const syncUpdateBooking = async (id: string, updates: Partial<Booking>): Promise<void> => {
  await syncPair(updateBookingInStore(id, updates), updateBookingInFirestore(id, updates));
};

export const syncDeleteBooking = async (id: string): Promise<void> => {
  await syncPair(deleteBookingFromStore(id), deleteBookingFromFirestore(id));
};

export const syncBulkDeleteBookings = async (ids: string[]): Promise<void> => {
  await syncPair(bulkDeleteBookingsFromStore(ids), bulkDeleteBookingsFromFirestore(ids));
};

// 6. Calendar Events
export const syncSaveCalendarEvent = async (event: CalendarEvent): Promise<void> => {
  await syncPair(saveCalendarEventToStore(event), saveCalendarEventToFirestore(event));
};

export const syncDeleteCalendarEvent = async (id: string): Promise<void> => {
  await syncPair(deleteCalendarEventFromStore(id), deleteCalendarEventFromFirestore(id));
};

// 7. Callback Requests
export const syncSaveCallbackRequest = async (req: CallbackRequest): Promise<void> => {
  await syncPair(saveCallbackRequestToStore(req), saveCallbackRequestToFirestore(req));
};

export const syncUpdateCallbackRequest = async (id: string, updates: Partial<CallbackRequest>): Promise<void> => {
  await syncPair(updateCallbackRequestInStore(id, updates), updateCallbackRequestInFirestore(id, updates));
};

export const syncDeleteCallbackRequest = async (id: string): Promise<void> => {
  await syncPair(deleteCallbackRequestFromStore(id), deleteCallbackRequestFromFirestore(id));
};

// 8. Testimonials
export const syncSaveTestimonial = async (testimonial: Testimonial): Promise<void> => {
  await syncPair(saveTestimonialToStore(testimonial), saveTestimonialToFirestore(testimonial));
};

export const syncDeleteTestimonial = async (id: string): Promise<void> => {
  await syncPair(deleteTestimonialFromStore(id), deleteTestimonialFromFirestore(id));
};

// 9. Site Settings (Announcement, Buffers)
export const syncSaveSiteSettings = async (settings: { bufferDaysBefore?: number; bufferDaysAfter?: number; announcement?: SiteAnnouncement }): Promise<void> => {
  await syncPair(saveSiteSettingsToStore(settings), saveSiteSettingsToFirestore(settings));
};

// 10. Activity Logs
export const syncSaveActivityLog = async (log: ActivityLog): Promise<void> => {
  await syncPair(saveActivityLogToStore(log), saveActivityLogToFirestore(log));
};

export const syncDeleteActivityLog = async (id: string): Promise<void> => {
  await syncPair(deleteActivityLogFromStore(id), deleteActivityLogFromFirestore(id));
};

export const syncClearAllActivityLogs = async (ids: string[]): Promise<void> => {
  await syncPair(clearAllActivityLogsFromStore(ids), clearAllActivityLogsFromFirestore(ids));
};

// 11. TikTok Reels & Live Hub
export const syncSaveVideoReel = async (reel: VideoReel): Promise<void> => {
  await syncPair(saveVideoReelToStore(reel), saveVideoReelToFirestore(reel));
};

export const syncDeleteVideoReel = async (id: string): Promise<void> => {
  await syncPair(deleteVideoReelFromStore(id), deleteVideoReelFromFirestore(id));
};

export const syncSaveTikTokConfig = async (config: TikTokSectionConfig): Promise<void> => {
  await syncPair(saveTikTokConfigToStore(config), saveTikTokConfigToFirestore(config));
};
