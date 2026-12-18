import { 
  collection, 
  doc, 
  getDoc,
  setDoc, 
  deleteDoc, 
  updateDoc, 
  onSnapshot, 
  getDocs,
  writeBatch,
  query,
  where,
  limit
} from 'firebase/firestore';
import { LEGACY_DEMO_DOC_IDS, INITIAL_ADMIN_USERS } from '../data/mockData';
import { APP_ENV } from '../config/env';
import { db, auth } from '../lib/firebase';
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
  TikTokSectionConfig,
  AdminUser
} from '../types';

export const COLLECTIONS = {
  CALENDAR_EVENTS: 'calendar_events',
  BOOKINGS: 'bookings',
  SERVICES: 'services',
  GALLERY: 'gallery_items',
  CATEGORIES: 'event_categories',
  CALLBACKS: 'callback_requests',
  TESTIMONIALS: 'testimonials',
  INVENTORY: 'inventory',
  SETTINGS: 'site_settings',
  ACTIVITY_LOGS: 'activity_logs',
  VIDEO_REELS: 'video_reels'
} as const;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operation: OperationType;
  path: string | null;
  authInfo: {
    userId: string | null;
    email: string | null;
    isAuthenticated: boolean;
  };
}

export function handleFirestoreError(error: unknown, operation: OperationType, path: string | null = null): FirestoreErrorInfo {
  const errMessage = error instanceof Error ? error.message : String(error);
  const currentUser = auth?.currentUser;
  const info: FirestoreErrorInfo = {
    error: errMessage,
    operation,
    path,
    authInfo: {
      userId: currentUser?.uid || null,
      email: currentUser?.email || null,
      isAuthenticated: Boolean(currentUser)
    }
  };
  console.error('[Firestore Error]', JSON.stringify(info));
  return info;
}

// Helper to sanitize objects recursively for Firestore (removes undefined which crashes setDoc)
export const cleanData = <T extends any>(data: T): T => {
  if (data === null || data === undefined) {
    return null as any;
  }
  if (Array.isArray(data)) {
    return data
      .filter((item) => item !== undefined)
      .map((item) => cleanData(item)) as any;
  }
  if (typeof data === 'object' && !(data instanceof Date)) {
    const result: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        const val = (data as any)[key];
        if (val !== undefined) {
          result[key] = cleanData(val);
        }
      }
    }
    return result;
  }
  return data;
};

export interface SnapshotMeta {
  hasPendingWrites: boolean;
  fromCache: boolean;
}

// --- Live Real-Time Listeners ---

export const subscribeToCalendarEvents = (callback: (events: CalendarEvent[], meta: SnapshotMeta) => void) => {
  const colRef = collection(db, COLLECTIONS.CALENDAR_EVENTS);
  return onSnapshot(colRef, (snapshot) => {
    const events: CalendarEvent[] = [];
    snapshot.forEach((docSnap) => {
      events.push({ id: docSnap.id, ...(docSnap.data() as Omit<CalendarEvent, 'id'>) });
    });
    callback(events, {
      hasPendingWrites: snapshot.metadata.hasPendingWrites,
      fromCache: snapshot.metadata.fromCache,
    });
  }, (err) => {
    console.warn('[Firestore] Calendar events sync listener notice:', err.message);
  });
};

export const subscribeToBookings = (callback: (bookings: Booking[], meta: SnapshotMeta) => void) => {
  const colRef = collection(db, COLLECTIONS.BOOKINGS);
  return onSnapshot(colRef, (snapshot) => {
    const bookings: Booking[] = [];
    snapshot.forEach((docSnap) => {
      bookings.push({ id: docSnap.id, ...(docSnap.data() as Omit<Booking, 'id'>) });
    });
    callback(bookings, {
      hasPendingWrites: snapshot.metadata.hasPendingWrites,
      fromCache: snapshot.metadata.fromCache,
    });
  }, (err) => {
    console.warn('[Firestore] Bookings sync listener notice:', err.message);
  });
};

export const subscribeToServices = (callback: (services: Service[], meta: SnapshotMeta) => void) => {
  const colRef = collection(db, COLLECTIONS.SERVICES);
  return onSnapshot(colRef, (snapshot) => {
    const services: Service[] = [];
    snapshot.forEach((docSnap) => {
      services.push({ id: docSnap.id, ...(docSnap.data() as Omit<Service, 'id'>) });
    });
    callback(services, {
      hasPendingWrites: snapshot.metadata.hasPendingWrites,
      fromCache: snapshot.metadata.fromCache,
    });
  }, (err) => {
    console.warn('[Firestore] Services sync listener notice:', err.message);
  });
};

export const subscribeToGallery = (callback: (items: GalleryItem[], meta: SnapshotMeta) => void) => {
  const colRef = collection(db, COLLECTIONS.GALLERY);
  return onSnapshot(colRef, (snapshot) => {
    const items: GalleryItem[] = [];
    snapshot.forEach((docSnap) => {
      items.push({ id: docSnap.id, ...(docSnap.data() as Omit<GalleryItem, 'id'>) });
    });
    callback(items, {
      hasPendingWrites: snapshot.metadata.hasPendingWrites,
      fromCache: snapshot.metadata.fromCache,
    });
  }, (err) => {
    console.warn('[Firestore] Gallery sync listener notice:', err.message);
  });
};

export const subscribeToCategories = (callback: (categories: EventCategoryItem[], meta: SnapshotMeta) => void) => {
  const colRef = collection(db, COLLECTIONS.CATEGORIES);
  return onSnapshot(colRef, (snapshot) => {
    const items: EventCategoryItem[] = [];
    snapshot.forEach((docSnap) => {
      items.push({ id: docSnap.id, ...(docSnap.data() as Omit<EventCategoryItem, 'id'>) });
    });
    callback(items, {
      hasPendingWrites: snapshot.metadata.hasPendingWrites,
      fromCache: snapshot.metadata.fromCache,
    });
  }, (err) => {
    console.warn('[Firestore] Categories sync listener notice:', err.message);
  });
};

export const subscribeToCallbacks = (callback: (callbacks: CallbackRequest[], meta: SnapshotMeta) => void) => {
  const colRef = collection(db, COLLECTIONS.CALLBACKS);
  return onSnapshot(colRef, (snapshot) => {
    const items: CallbackRequest[] = [];
    snapshot.forEach((docSnap) => {
      items.push({ id: docSnap.id, ...(docSnap.data() as Omit<CallbackRequest, 'id'>) });
    });
    callback(items, {
      hasPendingWrites: snapshot.metadata.hasPendingWrites,
      fromCache: snapshot.metadata.fromCache,
    });
  }, (err) => {
    console.warn('[Firestore] Callbacks sync listener notice:', err.message);
  });
};

export const subscribeToTestimonials = (callback: (testimonials: Testimonial[], meta: SnapshotMeta) => void) => {
  const colRef = collection(db, COLLECTIONS.TESTIMONIALS);
  return onSnapshot(colRef, (snapshot) => {
    const items: Testimonial[] = [];
    snapshot.forEach((docSnap) => {
      items.push({ id: docSnap.id, ...(docSnap.data() as Omit<Testimonial, 'id'>) });
    });
    callback(items, {
      hasPendingWrites: snapshot.metadata.hasPendingWrites,
      fromCache: snapshot.metadata.fromCache,
    });
  }, (err) => {
    console.warn('[Firestore] Testimonials sync listener notice:', err.message);
  });
};

export const subscribeToInventory = (callback: (inventory: InventoryItem[], meta: SnapshotMeta) => void) => {
  const colRef = collection(db, COLLECTIONS.INVENTORY);
  return onSnapshot(colRef, (snapshot) => {
    const items: InventoryItem[] = [];
    snapshot.forEach((docSnap) => {
      items.push({ id: docSnap.id, ...(docSnap.data() as Omit<InventoryItem, 'id'>) });
    });
    callback(items, {
      hasPendingWrites: snapshot.metadata.hasPendingWrites,
      fromCache: snapshot.metadata.fromCache,
    });
  }, (err) => {
    console.warn('[Firestore] Inventory sync listener notice:', err.message);
  });
};

export const subscribeToSiteSettings = (
  callback: (settings: { bufferDaysBefore?: number; bufferDaysAfter?: number; announcement?: SiteAnnouncement }, meta: SnapshotMeta) => void
) => {
  const docRef = doc(db, COLLECTIONS.SETTINGS, 'global_config');
  return onSnapshot(docRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as any, {
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
        fromCache: snapshot.metadata.fromCache,
      });
    }
  }, (err) => {
    console.warn('[Firestore] Site settings sync listener notice:', err.message);
  });
};

export const subscribeToActivityLogs = (callback: (logs: ActivityLog[], meta: SnapshotMeta) => void) => {
  const colRef = collection(db, COLLECTIONS.ACTIVITY_LOGS);
  return onSnapshot(colRef, (snapshot) => {
    const logs: ActivityLog[] = [];
    snapshot.forEach((docSnap) => {
      logs.push({ id: docSnap.id, ...(docSnap.data() as Omit<ActivityLog, 'id'>) });
    });
    // Sort descending by timestamp (newest first)
    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    callback(logs, {
      hasPendingWrites: snapshot.metadata.hasPendingWrites,
      fromCache: snapshot.metadata.fromCache,
    });
  }, (err) => {
    console.warn('[Firestore] Activity logs sync listener notice:', err.message);
  });
};

export const subscribeToVideoReels = (callback: (reels: VideoReel[], meta: SnapshotMeta) => void) => {
  const colRef = collection(db, COLLECTIONS.VIDEO_REELS);
  return onSnapshot(colRef, (snapshot) => {
    const reels: VideoReel[] = [];
    snapshot.forEach((docSnap) => {
      reels.push({ id: docSnap.id, ...(docSnap.data() as Omit<VideoReel, 'id'>) });
    });
    callback(reels, {
      hasPendingWrites: snapshot.metadata.hasPendingWrites,
      fromCache: snapshot.metadata.fromCache,
    });
  }, (err) => {
    console.warn('[Firestore] Video reels sync listener notice:', err.message);
  });
};

export const subscribeToTikTokConfig = (callback: (config: TikTokSectionConfig, meta: SnapshotMeta) => void) => {
  const docRef = doc(db, COLLECTIONS.SETTINGS, 'tiktok_section');
  return onSnapshot(docRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as TikTokSectionConfig, {
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
        fromCache: snapshot.metadata.fromCache,
      });
    }
  }, (err) => {
    console.warn('[Firestore] TikTok config sync listener notice:', err.message);
  });
};

export const lookupBookingsInFirestore = async (rawTerm: string): Promise<Booking[]> => {
  const clean = rawTerm.trim();
  if (!clean) return [];

  const results: Booking[] = [];
  const seenIds = new Set<string>();
  const normalizedUpper = clean.toUpperCase();
  const normalizedDigits = clean.replace(/[^0-9]/g, '');

  try {
    const colRef = collection(db, COLLECTIONS.BOOKINGS);

    const refQuery = query(colRef, where('referenceNumber', '==', normalizedUpper), limit(10));
    const refSnap = await getDocs(refQuery);
    refSnap.forEach((docSnap) => {
      if (!seenIds.has(docSnap.id)) {
        seenIds.add(docSnap.id);
        results.push({ id: docSnap.id, ...(docSnap.data() as Omit<Booking, 'id'>) });
      }
    });

    if (results.length === 0 && clean.length >= 6) {
      const phoneQuery = query(colRef, where('phone', '==', clean), limit(10));
      const phoneSnap = await getDocs(phoneQuery);
      phoneSnap.forEach((docSnap) => {
        if (!seenIds.has(docSnap.id)) {
          seenIds.add(docSnap.id);
          results.push({ id: docSnap.id, ...(docSnap.data() as Omit<Booking, 'id'>) });
        }
      });
    }

    if (results.length === 0) {
      const boundedSnap = await getDocs(query(colRef, limit(50)));
      boundedSnap.forEach((docSnap) => {
        if (seenIds.has(docSnap.id)) return;
        const data = docSnap.data() as Omit<Booking, 'id'>;
        const refMatch = (data.referenceNumber || '').toUpperCase() === normalizedUpper;
        const itemDigits = (data.phone || '').replace(/[^0-9]/g, '');
        const phoneMatch =
          normalizedDigits.length >= 6 &&
          itemDigits.length >= 6 &&
          itemDigits.slice(-9) === normalizedDigits.slice(-9);
        if (refMatch || phoneMatch) {
          seenIds.add(docSnap.id);
          results.push({ id: docSnap.id, ...data });
        }
      });
    }

    return results;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, COLLECTIONS.BOOKINGS);
    return [];
  }
};

// --- CRUD Operations synced directly with Firestore ---

// 1. Calendar Events Live Sync
export const saveCalendarEventToFirestore = async (event: CalendarEvent) => {
  try {
    const docRef = doc(db, COLLECTIONS.CALENDAR_EVENTS, event.id);
    await setDoc(docRef, cleanData(event));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${COLLECTIONS.CALENDAR_EVENTS}/${event.id}`);
    throw err;
  }
};

export const deleteCalendarEventFromFirestore = async (id: string) => {
  try {
    const docRef = doc(db, COLLECTIONS.CALENDAR_EVENTS, id);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTIONS.CALENDAR_EVENTS}/${id}`);
    throw err;
  }
};

// 2. Bookings Live Sync
export const saveBookingToFirestore = async (booking: Booking) => {
  try {
    const docRef = doc(db, COLLECTIONS.BOOKINGS, booking.id);
    await setDoc(docRef, cleanData(booking));
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${COLLECTIONS.BOOKINGS}/${booking.id}`);
    throw err;
  }
};

export const updateBookingInFirestore = async (id: string, updates: Partial<Booking>) => {
  try {
    const docRef = doc(db, COLLECTIONS.BOOKINGS, id);
    await updateDoc(docRef, cleanData(updates));
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${COLLECTIONS.BOOKINGS}/${id}`);
    throw err;
  }
};

export const deleteBookingFromFirestore = async (id: string) => {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, COLLECTIONS.BOOKINGS, id));
    batch.delete(doc(db, COLLECTIONS.CALENDAR_EVENTS, `cal-evt-${id}`));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTIONS.BOOKINGS}/${id}`);
    throw err;
  }
};

export const bulkDeleteBookingsFromFirestore = async (ids: string[]) => {
  try {
    const chunkSize = 200; // 200 bookings = 400 delete ops (safe under 500 batch limit)
    for (let i = 0; i < ids.length; i += chunkSize) {
      const chunk = ids.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      chunk.forEach((id) => {
        batch.delete(doc(db, COLLECTIONS.BOOKINGS, id));
        batch.delete(doc(db, COLLECTIONS.CALENDAR_EVENTS, `cal-evt-${id}`));
      });
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, COLLECTIONS.BOOKINGS);
    throw err;
  }
};

// 3. Services Live Sync
export const saveServiceToFirestore = async (service: Service): Promise<boolean> => {
  try {
    const docRef = doc(db, COLLECTIONS.SERVICES, service.id);
    await setDoc(docRef, cleanData(service));
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${COLLECTIONS.SERVICES}/${service.id}`);
    throw err;
  }
};

export const deleteServiceFromFirestore = async (id: string): Promise<boolean> => {
  try {
    const docRef = doc(db, COLLECTIONS.SERVICES, id);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTIONS.SERVICES}/${id}`);
    throw err;
  }
};

// 4. Gallery Items Live Sync
export const saveGalleryItemToFirestore = async (item: GalleryItem): Promise<boolean> => {
  try {
    const docRef = doc(db, COLLECTIONS.GALLERY, item.id);
    await setDoc(docRef, cleanData(item));
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${COLLECTIONS.GALLERY}/${item.id}`);
    throw err;
  }
};

export const deleteGalleryItemFromFirestore = async (id: string): Promise<boolean> => {
  try {
    const docRef = doc(db, COLLECTIONS.GALLERY, id);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTIONS.GALLERY}/${id}`);
    throw err;
  }
};

// 5. Event Categories Live Sync
export const saveEventCategoryToFirestore = async (category: EventCategoryItem) => {
  try {
    const docRef = doc(db, COLLECTIONS.CATEGORIES, category.id);
    await setDoc(docRef, cleanData(category));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${COLLECTIONS.CATEGORIES}/${category.id}`);
    throw err;
  }
};

export const deleteEventCategoryFromFirestore = async (id: string) => {
  try {
    const docRef = doc(db, COLLECTIONS.CATEGORIES, id);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTIONS.CATEGORIES}/${id}`);
    throw err;
  }
};

// 6. Callback Requests Live Sync
export const saveCallbackRequestToFirestore = async (req: CallbackRequest) => {
  try {
    const docRef = doc(db, COLLECTIONS.CALLBACKS, req.id);
    await setDoc(docRef, cleanData(req));
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${COLLECTIONS.CALLBACKS}/${req.id}`);
    throw err;
  }
};

export const updateCallbackRequestInFirestore = async (id: string, updates: Partial<CallbackRequest>) => {
  try {
    const docRef = doc(db, COLLECTIONS.CALLBACKS, id);
    await updateDoc(docRef, cleanData(updates));
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${COLLECTIONS.CALLBACKS}/${id}`);
    throw err;
  }
};

export const deleteCallbackRequestFromFirestore = async (id: string) => {
  try {
    const docRef = doc(db, COLLECTIONS.CALLBACKS, id);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTIONS.CALLBACKS}/${id}`);
    throw err;
  }
};

// 7. Testimonials Live Sync
export const saveTestimonialToFirestore = async (testimonial: Testimonial) => {
  try {
    const docRef = doc(db, COLLECTIONS.TESTIMONIALS, testimonial.id);
    await setDoc(docRef, cleanData(testimonial));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${COLLECTIONS.TESTIMONIALS}/${testimonial.id}`);
    throw err;
  }
};

export const deleteTestimonialFromFirestore = async (id: string) => {
  try {
    const docRef = doc(db, COLLECTIONS.TESTIMONIALS, id);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTIONS.TESTIMONIALS}/${id}`);
    throw err;
  }
};

// 8. Inventory Live Sync
export const saveInventoryItemToFirestore = async (item: InventoryItem) => {
  try {
    const docRef = doc(db, COLLECTIONS.INVENTORY, item.id);
    await setDoc(docRef, cleanData(item));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${COLLECTIONS.INVENTORY}/${item.id}`);
    throw err;
  }
};

export const deleteInventoryItemFromFirestore = async (id: string) => {
  try {
    const docRef = doc(db, COLLECTIONS.INVENTORY, id);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTIONS.INVENTORY}/${id}`);
    throw err;
  }
};

// 9. Site Settings Live Sync (Announcement, Buffers)
export const saveSiteSettingsToFirestore = async (settings: { bufferDaysBefore?: number; bufferDaysAfter?: number; announcement?: SiteAnnouncement }) => {
  try {
    const docRef = doc(db, COLLECTIONS.SETTINGS, 'global_config');
    await setDoc(docRef, cleanData(settings), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${COLLECTIONS.SETTINGS}/global_config`);
    throw err;
  }
};

// 10. Activity Logs Live Sync
export const saveActivityLogToFirestore = async (log: Omit<ActivityLog, 'id'> & { id?: string }) => {
  try {
    const logId = log.id || `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const docRef = doc(db, COLLECTIONS.ACTIVITY_LOGS, logId);
    const payload = cleanData({
      ...log,
      id: logId,
      createdAt: log.createdAt || new Date().toISOString()
    });
    await setDoc(docRef, payload);
    return logId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, COLLECTIONS.ACTIVITY_LOGS);
    return null;
  }
};

export const deleteActivityLogFromFirestore = async (id: string) => {
  try {
    const docRef = doc(db, COLLECTIONS.ACTIVITY_LOGS, id);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTIONS.ACTIVITY_LOGS}/${id}`);
    throw err;
  }
};

export const clearAllActivityLogsFromFirestore = async (logIds: string[] = []) => {
  try {
    const allIds = new Set<string>(logIds);
    const snap = await getDocs(collection(db, COLLECTIONS.ACTIVITY_LOGS));
    snap.forEach((docSnap) => allIds.add(docSnap.id));
    const idList = Array.from(allIds);
    const chunkSize = 400;
    for (let i = 0; i < idList.length; i += chunkSize) {
      const batch = writeBatch(db);
      idList.slice(i, i + chunkSize).forEach((id) => {
        batch.delete(doc(db, COLLECTIONS.ACTIVITY_LOGS, id));
      });
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, COLLECTIONS.ACTIVITY_LOGS);
    throw err;
  }
};

// 11. TikTok Reels & Live Hub Firestore Sync
export const saveVideoReelToFirestore = async (reel: VideoReel): Promise<boolean> => {
  try {
    const docRef = doc(db, COLLECTIONS.VIDEO_REELS, reel.id);
    await setDoc(docRef, cleanData(reel));
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${COLLECTIONS.VIDEO_REELS}/${reel.id}`);
    throw err;
  }
};

export const deleteVideoReelFromFirestore = async (id: string): Promise<boolean> => {
  try {
    const docRef = doc(db, COLLECTIONS.VIDEO_REELS, id);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTIONS.VIDEO_REELS}/${id}`);
    throw err;
  }
};

export const saveTikTokConfigToFirestore = async (config: TikTokSectionConfig): Promise<boolean> => {
  try {
    const docRef = doc(db, COLLECTIONS.SETTINGS, 'tiktok_section');
    await setDoc(docRef, cleanData(config));
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${COLLECTIONS.SETTINGS}/tiktok_section`);
    throw err;
  }
};

// 12. Admin Credentials (Hashed Only) Sync
export const subscribeToAdminCredentials = (callback: (users: AdminUser[]) => void) => {
  const docRef = doc(db, COLLECTIONS.SETTINGS, 'admin_credentials');
  return onSnapshot(docRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data() as { users?: AdminUser[] };
      if (Array.isArray(data?.users) && data.users.length > 0) {
        callback(data.users);
      }
    }
  }, (err) => {
    console.warn('[Firestore] Admin credentials sync listener notice:', err.message);
  });
};

export const saveAdminCredentialsToFirestore = async (users: AdminUser[]): Promise<boolean> => {
  try {
    const docRef = doc(db, COLLECTIONS.SETTINGS, 'admin_credentials');
    await setDoc(docRef, cleanData({
      users,
      updatedAt: new Date().toISOString()
    }), { merge: true });
    return true;
  } catch (err) {
    console.error('[Firestore] Error saving admin credentials to Firestore:', err);
    return false;
  }
};

// --- One-Time Legacy Demo Cleanup + Owner Credential Bootstrap ---
let legacyCleanupInFlight: Promise<boolean> | null = null;

export const runOneTimeLegacyCleanup = async (): Promise<boolean> => {
  if (legacyCleanupInFlight) {
    return legacyCleanupInFlight;
  }

  legacyCleanupInFlight = (async () => {
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return false;
      }

      const markerRef = doc(db, COLLECTIONS.SETTINGS, 'clean_slate_v1');
      const markerSnap = await getDoc(markerRef);
      if (markerSnap.exists()) {
        return false;
      }

      const batch = writeBatch(db);

    LEGACY_DEMO_DOC_IDS.services.forEach((id) => batch.delete(doc(db, COLLECTIONS.SERVICES, id)));
    LEGACY_DEMO_DOC_IDS.gallery_items.forEach((id) => batch.delete(doc(db, COLLECTIONS.GALLERY, id)));
    LEGACY_DEMO_DOC_IDS.video_reels.forEach((id) => batch.delete(doc(db, COLLECTIONS.VIDEO_REELS, id)));
    LEGACY_DEMO_DOC_IDS.calendar_events.forEach((id) => batch.delete(doc(db, COLLECTIONS.CALENDAR_EVENTS, id)));
    LEGACY_DEMO_DOC_IDS.event_categories.forEach((id) => batch.delete(doc(db, COLLECTIONS.CATEGORIES, id)));
    LEGACY_DEMO_DOC_IDS.testimonials.forEach((id) => batch.delete(doc(db, COLLECTIONS.TESTIMONIALS, id)));
    LEGACY_DEMO_DOC_IDS.inventory.forEach((id) => batch.delete(doc(db, COLLECTIONS.INVENTORY, id)));
    LEGACY_DEMO_DOC_IDS.bookings.forEach((id) => {
      batch.delete(doc(db, COLLECTIONS.BOOKINGS, id));
      batch.delete(doc(db, COLLECTIONS.CALENDAR_EVENTS, `cal-evt-${id}`));
    });
    LEGACY_DEMO_DOC_IDS.callback_requests.forEach((id) => batch.delete(doc(db, COLLECTIONS.CALLBACKS, id)));
    LEGACY_DEMO_DOC_IDS.activity_logs.forEach((id) => batch.delete(doc(db, COLLECTIONS.ACTIVITY_LOGS, id)));

    // Clean legacy sub-admins and old placeholder email from admin_credentials while preserving Major Admin password
    const credsRef = doc(db, COLLECTIONS.SETTINGS, 'admin_credentials');
    const credsSnap = await getDoc(credsRef);
    if (credsSnap.exists()) {
      const data = credsSnap.data() as { users?: AdminUser[] };
      const existingUsers = Array.isArray(data?.users) ? data.users : [];
      const legacySubSet = new Set<string>(LEGACY_DEMO_DOC_IDS.subAdminIds);
      const cleanedUsers = existingUsers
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
        }));
      batch.set(
        credsRef,
        cleanData({
          users: cleanedUsers.length > 0 ? cleanedUsers : INITIAL_ADMIN_USERS,
          updatedAt: new Date().toISOString(),
        }),
        { merge: true }
      );
    } else {
      batch.set(
        credsRef,
        cleanData({
          users: INITIAL_ADMIN_USERS,
          updatedAt: new Date().toISOString(),
        })
      );
    }

    // Ensure global announcement starts disabled until admin configures it
    batch.set(
      doc(db, COLLECTIONS.SETTINGS, 'global_config'),
      cleanData({
        bufferDaysBefore: 2,
        bufferDaysAfter: 0,
        announcement: {
          enabled: false,
          badge: 'SBL EVENTS',
          message: '',
          actionText: 'Get Quote',
          actionType: 'booking',
          urgent: false,
        },
      }),
      { merge: true }
    );

    batch.set(markerRef, {
      cleanedAt: new Date().toISOString(),
      version: 1,
    });

    await batch.commit();
    return true;
  } catch (err) {
    console.warn('[Firestore] Legacy cleanup notice:', err);
    return false;
  }
  })();

  return legacyCleanupInFlight;
};

export const wipeAllWorkspaceDataFromFirestore = async (): Promise<void> => {
  const collectionNames = [
    COLLECTIONS.SERVICES,
    COLLECTIONS.GALLERY,
    COLLECTIONS.VIDEO_REELS,
    COLLECTIONS.CALENDAR_EVENTS,
    COLLECTIONS.CATEGORIES,
    COLLECTIONS.TESTIMONIALS,
    COLLECTIONS.INVENTORY,
    COLLECTIONS.BOOKINGS,
    COLLECTIONS.CALLBACKS,
    COLLECTIONS.ACTIVITY_LOGS,
  ];

  const refsToDelete = [];
  for (const colName of collectionNames) {
    const snap = await getDocs(collection(db, colName));
    snap.forEach((docSnap) => {
      refsToDelete.push(docSnap.ref);
    });
  }

  const chunkSize = 400;
  for (let i = 0; i < refsToDelete.length; i += chunkSize) {
    const batch = writeBatch(db);
    refsToDelete.slice(i, i + chunkSize).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }

  await setDoc(
    doc(db, COLLECTIONS.SETTINGS, 'global_config'),
    cleanData({
      bufferDaysBefore: 2,
      bufferDaysAfter: 0,
      announcement: {
        enabled: false,
        badge: 'SBL EVENTS',
        message: '',
        actionText: 'Get Quote',
        actionType: 'booking',
        urgent: false,
      },
    })
  );
};

// Minimal bootstrap: never writes demo items; only runs one-time legacy cleanup & ensures Major Admin credential doc exists
export const seedInitialDataIfEmpty = async (_initialData?: any) => {
  try {
    await runOneTimeLegacyCleanup();
  } catch (err) {
    console.warn('[Firestore] Note on bootstrapping:', err);
  }
};
