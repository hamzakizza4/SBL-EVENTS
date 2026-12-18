import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Service, GalleryItem, ServiceCategory, VideoReel, TikTokSectionConfig } from '../types';
import { INITIAL_SERVICES, GALLERY_ITEMS, VIDEO_REELS, DEFAULT_TIKTOK_SECTION_CONFIG } from '../data/mockData';
import { 
  subscribeToServices, 
  subscribeToGallery, 
  saveServiceToFirestore, 
  deleteServiceFromFirestore, 
  saveGalleryItemToFirestore, 
  deleteGalleryItemFromFirestore,
  subscribeToVideoReels,
  subscribeToTikTokConfig,
  saveVideoReelToFirestore,
  deleteVideoReelFromFirestore,
  saveTikTokConfigToFirestore,
  cleanData
} from '../services/firestoreSync';
import { 
  saveServiceToStore, 
  deleteServiceFromStore, 
  saveGalleryItemToStore, 
  deleteGalleryItemFromStore,
  saveVideoReelToStore,
  deleteVideoReelFromStore,
  saveTikTokConfigToStore,
  setLocalItem,
  isWorkspaceCleanSlateActive,
  STORAGE_KEYS
} from '../services/localStorageSync';
import { isFirebaseConfigured, resolvedFirebaseConfig } from '../lib/firebase';

export type ContentSyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export interface AdminContentSyncContextType {
  // Live State (Reflected across all views)
  services: Service[];
  galleryItems: GalleryItem[];
  videoReels: VideoReel[];
  tiktokConfig: TikTokSectionConfig;
  
  // Real-time Cloud Sync Telemetry
  syncStatus: ContentSyncStatus;
  isSyncing: boolean;
  lastSyncedAt: Date | null;
  syncError: string | null;
  isCloudConnected: boolean;
  pendingSyncCount: number;

  // Services Operations (Guaranteed Firestore Persistence)
  addService: (serviceData: Omit<Service, 'id'> & { id?: string }) => Promise<Service>;
  updateService: (id: string, updates: Partial<Service>) => Promise<boolean>;
  deleteService: (id: string) => Promise<boolean>;
  addServiceImage: (serviceId: string, imageUrl: string) => Promise<boolean>;
  removeServiceImage: (serviceId: string, imageIndex: number) => Promise<boolean>;
  setServiceCoverImage: (serviceId: string, imageUrl: string) => Promise<boolean>;
  addServiceVideo: (
    serviceId: string, 
    video: { title: string; url: string; platform?: 'tiktok' | 'youtube' | 'mp4' | 'other' }
  ) => Promise<boolean>;
  removeServiceVideo: (serviceId: string, videoId: string) => Promise<boolean>;
  resetServicesToDefault: () => Promise<boolean>;

  // Gallery Operations (Guaranteed Firestore Persistence)
  addGalleryItem: (itemData: Omit<GalleryItem, 'id'> & { id?: string; createdAt?: string }) => Promise<GalleryItem>;
  updateGalleryItem: (id: string, updates: Partial<GalleryItem>) => Promise<boolean>;
  deleteGalleryItem: (id: string) => Promise<boolean>;
  resetGalleryToDefault: () => Promise<boolean>;

  // TikTok Live Showcase & Reels Operations (Guaranteed Firestore Persistence)
  addVideoReel: (reelData: Omit<VideoReel, 'id'> & { id?: string }) => Promise<VideoReel>;
  updateVideoReel: (id: string, updates: Partial<VideoReel>) => Promise<boolean>;
  deleteVideoReel: (id: string) => Promise<boolean>;
  resetVideoReelsToDefault: () => Promise<boolean>;
  updateTikTokConfig: (updates: Partial<TikTokSectionConfig>) => Promise<boolean>;
  resetTikTokConfigToDefault: () => Promise<boolean>;

  // Maintenance & Portability Handlers
  forceRefreshFromCloud: () => Promise<void>;
  retryPendingSync: () => Promise<void>;
  clearAllContentState: () => void;
}

const LOCAL_STORAGE_SERVICES_KEY = 'sbl_services_catalog_v2';
const LOCAL_STORAGE_GALLERY_KEY = 'sbl_gallery_showcase_v2';
const LOCAL_STORAGE_REELS_KEY = 'sbl_video_reels_v2';
const LOCAL_STORAGE_TIKTOK_CONFIG_KEY = 'sbl_tiktok_config_v2';
const LOCAL_STORAGE_PENDING_QUEUE_KEY = 'sbl_pending_content_sync_queue';

interface PendingSyncAction {
  id: string;
  type: 'save_service' | 'delete_service' | 'save_gallery' | 'delete_gallery' | 'save_reel' | 'delete_reel' | 'save_tiktok_config';
  data?: any;
  targetId: string;
  timestamp: number;
}

const OFFICIAL_TIKTOK_URL = 'https://www.tiktok.com/@sblofficial92';
const LEGACY_TIKTOK_URL_PATTERN = /vm\.tiktok\.com\/ZS9BfEAJpnj3Y|tiktok\.com\/@sbleventsug/i;

const normalizeTikTokConfig = (cfg: TikTokSectionConfig): TikTokSectionConfig => {
  const rawTiktokUrl = (cfg.tiktokUrl || '').trim();
  const rawProfileUrl = (cfg.profileUrl || '').trim();
  const normalizedUrl =
    !rawTiktokUrl || LEGACY_TIKTOK_URL_PATTERN.test(rawTiktokUrl)
      ? OFFICIAL_TIKTOK_URL
      : rawTiktokUrl;
  const normalizedProfileUrl =
    !rawProfileUrl || LEGACY_TIKTOK_URL_PATTERN.test(rawProfileUrl)
      ? normalizedUrl
      : rawProfileUrl;
  const rawHandle = (cfg.tiktokHandle || '').trim();
  const normalizedHandle =
    !rawHandle || rawHandle.toLowerCase() === '@sbleventsug'
      ? '@sblofficial92'
      : rawHandle;

  return {
    ...cfg,
    tiktokUrl: normalizedUrl,
    profileUrl: normalizedProfileUrl,
    tiktokHandle: normalizedHandle,
  };
};

const AdminContentSyncContext = createContext<AdminContentSyncContextType | null>(null);

export const AdminContentSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Initial State: Load from localStorage (empty arrays if clean slate)
  const [services, setServices] = useState<Service[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_SERVICES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      if (isWorkspaceCleanSlateActive()) return [];
    } catch {
      // ignore
    }
    return isWorkspaceCleanSlateActive() ? [] : INITIAL_SERVICES;
  });

  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_GALLERY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      if (isWorkspaceCleanSlateActive()) return [];
    } catch {
      // ignore
    }
    return isWorkspaceCleanSlateActive() ? [] : GALLERY_ITEMS;
  });

  const [videoReels, setVideoReels] = useState<VideoReel[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_REELS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      if (isWorkspaceCleanSlateActive()) return [];
    } catch {
      // ignore
    }
    return isWorkspaceCleanSlateActive() ? [] : VIDEO_REELS;
  });

  const [tiktokConfig, setTiktokConfig] = useState<TikTokSectionConfig>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_TIKTOK_CONFIG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.title) return normalizeTikTokConfig(parsed);
      }
    } catch {
      // ignore
    }
    return normalizeTikTokConfig(DEFAULT_TIKTOK_SECTION_CONFIG);
  });

  // 2. Cloud Synchronization Status Tracking
  const [syncStatus, setSyncStatus] = useState<ContentSyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(navigator.onLine && isFirebaseConfigured());
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);

  // Queue & live state refs for atomic, concurrent-safe mutations
  const pendingQueueRef = useRef<PendingSyncAction[]>([]);
  const servicesRef = useRef<Service[]>(services);
  const galleryRef = useRef<GalleryItem[]>(galleryItems);
  const reelsRef = useRef<VideoReel[]>(videoReels);
  const tiktokConfigRef = useRef<TikTokSectionConfig>(tiktokConfig);
  const lastLocalWriteAtRef = useRef<number>(0);

  useEffect(() => {
    servicesRef.current = services;
  }, [services]);

  useEffect(() => {
    galleryRef.current = galleryItems;
  }, [galleryItems]);

  useEffect(() => {
    reelsRef.current = videoReels;
  }, [videoReels]);

  useEffect(() => {
    tiktokConfigRef.current = tiktokConfig;
  }, [tiktokConfig]);

  const emitRemoteContentUpdate = (section: 'services' | 'gallery' | 'reels' | 'tiktok', summary: string) => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(
      new CustomEvent('sbl:remote-content-updated', {
        detail: { section, summary, timestamp: Date.now() },
      })
    );
  };

  // Load offline queue on mount
  useEffect(() => {
    try {
      const queueRaw = localStorage.getItem(LOCAL_STORAGE_PENDING_QUEUE_KEY);
      if (queueRaw) {
        const parsed = JSON.parse(queueRaw);
        if (Array.isArray(parsed)) {
          pendingQueueRef.current = parsed;
          setPendingSyncCount(parsed.length);
        }
      }
    } catch {
      pendingQueueRef.current = [];
    }
  }, []);

  const persistPendingQueue = (queue: PendingSyncAction[]) => {
    pendingQueueRef.current = queue;
    setPendingSyncCount(queue.length);
    try {
      localStorage.setItem(LOCAL_STORAGE_PENDING_QUEUE_KEY, JSON.stringify(queue));
    } catch {
      // ignore
    }
  };

  const enqueuePendingAction = (action: Omit<PendingSyncAction, 'id' | 'timestamp'>) => {
    const newAction: PendingSyncAction = {
      ...action,
      id: `sync-act-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      timestamp: Date.now(),
    };
    const updated = [...pendingQueueRef.current, newAction];
    persistPendingQueue(updated);
  };

  // Re-flush pending sync actions when connectivity returns
  const retryPendingSync = useCallback(async () => {
    if (!navigator.onLine || pendingQueueRef.current.length === 0) return;

    setSyncStatus('syncing');
    lastLocalWriteAtRef.current = Date.now();
    const queue = [...pendingQueueRef.current];
    const remaining: PendingSyncAction[] = [];

    for (const action of queue) {
      try {
        if (action.type === 'save_service' && action.data) {
          await saveServiceToFirestore(action.data);
        } else if (action.type === 'delete_service') {
          await deleteServiceFromFirestore(action.targetId);
        } else if (action.type === 'save_gallery' && action.data) {
          await saveGalleryItemToFirestore(action.data);
        } else if (action.type === 'delete_gallery') {
          await deleteGalleryItemFromFirestore(action.targetId);
        } else if (action.type === 'save_reel' && action.data) {
          await saveVideoReelToFirestore(action.data);
        } else if (action.type === 'delete_reel') {
          await deleteVideoReelFromFirestore(action.targetId);
        } else if (action.type === 'save_tiktok_config' && action.data) {
          await saveTikTokConfigToFirestore(action.data);
        }
      } catch (err) {
        console.warn('[ContentSync] Failed to flush queued sync item:', action, err);
        remaining.push(action);
      }
    }

    persistPendingQueue(remaining);
    if (remaining.length === 0) {
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
    } else {
      setSyncStatus('error');
    }
  }, []);

  // Monitor network connectivity
  useEffect(() => {
    const handleOnline = () => {
      setIsCloudConnected(true);
      retryPendingSync();
    };
    const handleOffline = () => {
      setIsCloudConnected(false);
      setSyncStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [retryPendingSync]);

  // 3. Real-Time Cloud Listeners (Always accept empty [] so admin clears propagate live to all visitors)
  useEffect(() => {
    let isSubscribed = true;
    let initialServicesLoaded = false;
    let initialGalleryLoaded = false;
    let initialReelsLoaded = false;
    let initialTikTokLoaded = false;
    let prevServicesHash = '';
    let prevGalleryHash = '';
    let prevReelsHash = '';
    let prevTikTokHash = '';

    // A. Subscribe to Services in Cloud Firestore
    const unsubServices = subscribeToServices((cloudServices, meta) => {
      if (!isSubscribed || !Array.isArray(cloudServices)) return;
      const nextHash = JSON.stringify(cloudServices);
      const isRemoteUpdate =
        initialServicesLoaded &&
        !meta?.hasPendingWrites &&
        nextHash !== prevServicesHash &&
        Date.now() - lastLocalWriteAtRef.current > 2500;

      prevServicesHash = nextHash;
      initialServicesLoaded = true;

      servicesRef.current = cloudServices;
      setServices(cloudServices);
      try {
        localStorage.setItem(LOCAL_STORAGE_SERVICES_KEY, nextHash);
        setLocalItem(STORAGE_KEYS.SERVICES, cloudServices);
      } catch {
        // ignore
      }
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setIsCloudConnected(true);

      if (isRemoteUpdate) {
        emitRemoteContentUpdate(
          'services',
          cloudServices.length > 0
            ? `Service catalog updated (${cloudServices.length} live package${cloudServices.length === 1 ? '' : 's'}).`
            : 'Service catalog updated by SBL Events Admin.'
        );
      }
    });

    // B. Subscribe to Gallery Items in Cloud Firestore
    const unsubGallery = subscribeToGallery((cloudGallery, meta) => {
      if (!isSubscribed || !Array.isArray(cloudGallery)) return;
      const nextHash = JSON.stringify(cloudGallery);
      const isRemoteUpdate =
        initialGalleryLoaded &&
        !meta?.hasPendingWrites &&
        nextHash !== prevGalleryHash &&
        Date.now() - lastLocalWriteAtRef.current > 2500;

      prevGalleryHash = nextHash;
      initialGalleryLoaded = true;

      galleryRef.current = cloudGallery;
      setGalleryItems(cloudGallery);
      try {
        localStorage.setItem(LOCAL_STORAGE_GALLERY_KEY, nextHash);
        setLocalItem(STORAGE_KEYS.GALLERY, cloudGallery);
      } catch {
        // ignore
      }
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setIsCloudConnected(true);

      if (isRemoteUpdate) {
        emitRemoteContentUpdate(
          'gallery',
          cloudGallery.length > 0
            ? `Events portfolio updated (${cloudGallery.length} showcase${cloudGallery.length === 1 ? '' : 's'} live).`
            : 'Events portfolio updated by SBL Events Admin.'
        );
      }
    });

    // C. Subscribe to Video Reels in Cloud Firestore
    const unsubReels = subscribeToVideoReels((cloudReels, meta) => {
      if (!isSubscribed || !Array.isArray(cloudReels)) return;
      const nextHash = JSON.stringify(cloudReels);
      const isRemoteUpdate =
        initialReelsLoaded &&
        !meta?.hasPendingWrites &&
        nextHash !== prevReelsHash &&
        Date.now() - lastLocalWriteAtRef.current > 2500;

      prevReelsHash = nextHash;
      initialReelsLoaded = true;

      reelsRef.current = cloudReels;
      setVideoReels(cloudReels);
      try {
        localStorage.setItem(LOCAL_STORAGE_REELS_KEY, nextHash);
        setLocalItem(STORAGE_KEYS.VIDEO_REELS, cloudReels);
      } catch {
        // ignore
      }
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setIsCloudConnected(true);

      if (isRemoteUpdate) {
        emitRemoteContentUpdate(
          'reels',
          'Live TikTok setup reels were just updated.'
        );
      }
    });

    // D. Subscribe to TikTok Section Config
    const unsubTikTokConfig = subscribeToTikTokConfig((cloudConfig, meta) => {
      if (!isSubscribed || !cloudConfig || !cloudConfig.title) return;
      const normalizedConfig = normalizeTikTokConfig(cloudConfig);
      const nextHash = JSON.stringify(normalizedConfig);
      const isRemoteUpdate =
        initialTikTokLoaded &&
        !meta?.hasPendingWrites &&
        nextHash !== prevTikTokHash &&
        Date.now() - lastLocalWriteAtRef.current > 2500;

      prevTikTokHash = nextHash;
      initialTikTokLoaded = true;

      tiktokConfigRef.current = normalizedConfig;
      setTiktokConfig(normalizedConfig);
      try {
        localStorage.setItem(LOCAL_STORAGE_TIKTOK_CONFIG_KEY, nextHash);
        setLocalItem(STORAGE_KEYS.TIKTOK_CONFIG, normalizedConfig);
      } catch {
        // ignore
      }
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setIsCloudConnected(true);

      if (isRemoteUpdate) {
        emitRemoteContentUpdate(
          'tiktok',
          `Live showcase hub settings updated (${normalizedConfig.tiktokHandle}).`
        );
      }
    });

    return () => {
      isSubscribed = false;
      if (typeof unsubServices === 'function') unsubServices();
      if (typeof unsubGallery === 'function') unsubGallery();
      if (typeof unsubReels === 'function') unsubReels();
      if (typeof unsubTikTokConfig === 'function') unsubTikTokConfig();
    };
  }, []);

  // 4. Force manual refresh from cloud
  const forceRefreshFromCloud = useCallback(async () => {
    setSyncStatus('syncing');
    try {
      await retryPendingSync();
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
    } catch (err: any) {
      setSyncStatus('error');
      setSyncError(err?.message || 'Failed to sync with cloud');
    }
  }, [retryPendingSync]);

  // ==========================================
  // SERVICES OPERATIONS (Immediate Persistence)
  // ==========================================

  const addService = useCallback(async (serviceData: Omit<Service, 'id'> & { id?: string }): Promise<Service> => {
    const newService: Service = {
      ...serviceData,
      id: serviceData.id || `srv-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    };

    lastLocalWriteAtRef.current = Date.now();
    const nextList = [...servicesRef.current, newService];
    servicesRef.current = nextList;
    setServices(nextList);

    try {
      saveServiceToStore(newService).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_SERVICES_KEY, JSON.stringify(nextList));
    } catch (e) {
      console.warn('[ContentSync] Local storage write warning:', e);
    }

    setSyncStatus('syncing');
    try {
      await saveServiceToFirestore(newService);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
    } catch (err: any) {
      console.error('[ContentSync] Cloud save failed for service:', err);
      enqueuePendingAction({ type: 'save_service', targetId: newService.id, data: newService });
      setSyncStatus('offline');
      setSyncError(err?.message || 'Saved locally, queued for cloud sync');
    }

    return newService;
  }, []);

  const updateService = useCallback(async (id: string, updates: Partial<Service>): Promise<boolean> => {
    const currentItem = servicesRef.current.find((srv) => srv.id === id);
    if (!currentItem) return false;

    lastLocalWriteAtRef.current = Date.now();
    const updatedTarget: Service = { ...currentItem, ...updates };
    const updatedList = servicesRef.current.map((srv) => (srv.id === id ? updatedTarget : srv));
    servicesRef.current = updatedList;
    setServices(updatedList);

    try {
      saveServiceToStore(updatedTarget).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_SERVICES_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.warn('[ContentSync] Local storage write warning:', e);
    }

    setSyncStatus('syncing');
    try {
      await saveServiceToFirestore(updatedTarget);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
      return true;
    } catch (err: any) {
      console.error('[ContentSync] Cloud update failed for service:', err);
      enqueuePendingAction({ type: 'save_service', targetId: id, data: updatedTarget });
      setSyncStatus('offline');
      setSyncError(err?.message || 'Updated locally, queued for cloud sync');
      return true;
    }
  }, []);

  const deleteService = useCallback(async (id: string): Promise<boolean> => {
    lastLocalWriteAtRef.current = Date.now();
    const updatedList = servicesRef.current.filter((srv) => srv.id !== id);
    servicesRef.current = updatedList;
    setServices(updatedList);

    try {
      deleteServiceFromStore(id).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_SERVICES_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.warn('[ContentSync] Local storage delete warning:', e);
    }

    setSyncStatus('syncing');
    try {
      await deleteServiceFromFirestore(id);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
      return true;
    } catch (err: any) {
      console.error('[ContentSync] Cloud delete failed for service:', err);
      enqueuePendingAction({ type: 'delete_service', targetId: id });
      setSyncStatus('offline');
      setSyncError(err?.message || 'Deleted locally, queued for cloud sync');
      return true;
    }
  }, []);

  const addServiceImage = useCallback(async (serviceId: string, imageUrl: string): Promise<boolean> => {
    if (!imageUrl.trim()) return false;
    const target = servicesRef.current.find((s) => s.id === serviceId);
    if (!target) return false;

    const currentGallery = target.galleryImages || [];
    const updatedGallery = [...currentGallery, imageUrl.trim()];
    return updateService(serviceId, { galleryImages: updatedGallery });
  }, [updateService]);

  const removeServiceImage = useCallback(async (serviceId: string, imageIndex: number): Promise<boolean> => {
    const target = servicesRef.current.find((s) => s.id === serviceId);
    if (!target || !target.galleryImages) return false;

    const updatedGallery = [...target.galleryImages];
    updatedGallery.splice(imageIndex, 1);
    return updateService(serviceId, { galleryImages: updatedGallery });
  }, [updateService]);

  const setServiceCoverImage = useCallback(async (serviceId: string, imageUrl: string): Promise<boolean> => {
    if (!imageUrl.trim()) return false;
    return updateService(serviceId, { image: imageUrl.trim() });
  }, [updateService]);

  const addServiceVideo = useCallback(async (
    serviceId: string, 
    video: { title: string; url: string; platform?: 'tiktok' | 'youtube' | 'mp4' | 'other' }
  ): Promise<boolean> => {
    if (!video.url.trim()) return false;
    const target = servicesRef.current.find((s) => s.id === serviceId);
    if (!target) return false;

    const newVideo = {
      id: `vid-${Date.now()}`,
      title: video.title.trim() || `${target.title} Video`,
      url: video.url.trim(),
      platform: video.platform || (video.url.includes('tiktok') ? 'tiktok' : video.url.includes('youtube') || video.url.includes('youtu.be') ? 'youtube' : 'other'),
    };

    const currentVideos = target.videos || [];
    return updateService(serviceId, { videos: [...currentVideos, newVideo] });
  }, [updateService]);

  const removeServiceVideo = useCallback(async (serviceId: string, videoId: string): Promise<boolean> => {
    const target = servicesRef.current.find((s) => s.id === serviceId);
    if (!target || !target.videos) return false;

    const updatedVideos = target.videos.filter((v, idx) => v.id !== videoId && String(idx) !== videoId);
    return updateService(serviceId, { videos: updatedVideos });
  }, [updateService]);

  const resetServicesToDefault = useCallback(async (): Promise<boolean> => {
    lastLocalWriteAtRef.current = Date.now();
    const idsToDelete = servicesRef.current.map((s) => s.id);
    servicesRef.current = [];
    setServices([]);

    try {
      localStorage.setItem(LOCAL_STORAGE_SERVICES_KEY, JSON.stringify([]));
      setLocalItem(STORAGE_KEYS.SERVICES, []);
    } catch (e) {
      console.warn('[ContentSync] Local storage clear warning:', e);
    }

    setSyncStatus('syncing');
    const results = await Promise.allSettled(idsToDelete.map((id) => deleteServiceFromFirestore(id)));
    let hadFailure = false;
    results.forEach((res, idx) => {
      if (res.status === 'rejected') {
        hadFailure = true;
        enqueuePendingAction({ type: 'delete_service', targetId: idsToDelete[idx] });
      }
    });
    if (hadFailure) {
      setSyncStatus('offline');
    } else {
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
    }
    return true;
  }, []);

  // ==========================================
  // GALLERY OPERATIONS (Immediate Persistence)
  // ==========================================

  const addGalleryItem = useCallback(async (itemData: Omit<GalleryItem, 'id'> & { id?: string; createdAt?: string }): Promise<GalleryItem> => {
    const newItem: GalleryItem = {
      ...itemData,
      id: itemData.id || `gal-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: itemData.createdAt || new Date().toISOString(),
    };

    lastLocalWriteAtRef.current = Date.now();
    const nextList = [newItem, ...galleryRef.current];
    galleryRef.current = nextList;
    setGalleryItems(nextList);

    try {
      saveGalleryItemToStore(newItem).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_GALLERY_KEY, JSON.stringify(nextList));
    } catch (e) {
      console.warn('[ContentSync] Local storage write warning:', e);
    }

    setSyncStatus('syncing');
    try {
      await saveGalleryItemToFirestore(newItem);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
    } catch (err: any) {
      console.error('[ContentSync] Cloud save failed for gallery item:', err);
      enqueuePendingAction({ type: 'save_gallery', targetId: newItem.id, data: newItem });
      setSyncStatus('offline');
      setSyncError(err?.message || 'Event showcase saved locally, queued for cloud sync');
    }

    return newItem;
  }, []);

  const updateGalleryItem = useCallback(async (id: string, updates: Partial<GalleryItem>): Promise<boolean> => {
    const currentItem = galleryRef.current.find((item) => item.id === id);
    if (!currentItem) return false;

    lastLocalWriteAtRef.current = Date.now();
    const updatedTarget: GalleryItem = { ...currentItem, ...updates };
    const updatedList = galleryRef.current.map((item) => (item.id === id ? updatedTarget : item));
    galleryRef.current = updatedList;
    setGalleryItems(updatedList);

    try {
      saveGalleryItemToStore(updatedTarget).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_GALLERY_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.warn('[ContentSync] Local storage write warning:', e);
    }

    setSyncStatus('syncing');
    try {
      await saveGalleryItemToFirestore(updatedTarget);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
      return true;
    } catch (err: any) {
      console.error('[ContentSync] Cloud update failed for gallery item:', err);
      enqueuePendingAction({ type: 'save_gallery', targetId: id, data: updatedTarget });
      setSyncStatus('offline');
      setSyncError(err?.message || 'Updated locally, queued for cloud sync');
      return true;
    }
  }, []);

  const deleteGalleryItem = useCallback(async (id: string): Promise<boolean> => {
    lastLocalWriteAtRef.current = Date.now();
    const updatedList = galleryRef.current.filter((item) => item.id !== id);
    galleryRef.current = updatedList;
    setGalleryItems(updatedList);

    try {
      deleteGalleryItemFromStore(id).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_GALLERY_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.warn('[ContentSync] Local storage delete warning:', e);
    }

    setSyncStatus('syncing');
    try {
      await deleteGalleryItemFromFirestore(id);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
      return true;
    } catch (err: any) {
      console.error('[ContentSync] Cloud delete failed for gallery item:', err);
      enqueuePendingAction({ type: 'delete_gallery', targetId: id });
      setSyncStatus('offline');
      setSyncError(err?.message || 'Deleted locally, queued for cloud sync');
      return true;
    }
  }, []);

  const resetGalleryToDefault = useCallback(async (): Promise<boolean> => {
    lastLocalWriteAtRef.current = Date.now();
    const idsToDelete = galleryRef.current.map((g) => g.id);
    galleryRef.current = [];
    setGalleryItems([]);

    try {
      localStorage.setItem(LOCAL_STORAGE_GALLERY_KEY, JSON.stringify([]));
      setLocalItem(STORAGE_KEYS.GALLERY, []);
    } catch (e) {
      console.warn('[ContentSync] Local storage clear warning:', e);
    }

    setSyncStatus('syncing');
    const results = await Promise.allSettled(idsToDelete.map((id) => deleteGalleryItemFromFirestore(id)));
    let hadFailure = false;
    results.forEach((res, idx) => {
      if (res.status === 'rejected') {
        hadFailure = true;
        enqueuePendingAction({ type: 'delete_gallery', targetId: idsToDelete[idx] });
      }
    });
    if (hadFailure) {
      setSyncStatus('offline');
    } else {
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
    }
    return true;
  }, []);

  // ====================================================
  // TIKTOK LIVE SHOWCASE & REELS OPERATIONS
  // ====================================================

  const addVideoReel = useCallback(async (reelData: Omit<VideoReel, 'id'> & { id?: string }): Promise<VideoReel> => {
    const newId = reelData.id || `reel-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newReel: VideoReel = {
      ...reelData,
      id: newId,
    };

    lastLocalWriteAtRef.current = Date.now();
    const updatedList = [newReel, ...reelsRef.current];
    reelsRef.current = updatedList;
    setVideoReels(updatedList);

    try {
      saveVideoReelToStore(newReel).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_REELS_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.warn('[ContentSync] Local storage write warning:', e);
    }

    setSyncStatus('syncing');
    try {
      await saveVideoReelToFirestore(newReel);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
    } catch (err: any) {
      console.error('[ContentSync] Cloud save failed for reel:', err);
      enqueuePendingAction({ type: 'save_reel', targetId: newId, data: newReel });
      setSyncStatus('offline');
      setSyncError(err?.message || 'Reel saved locally, queued for cloud sync');
    }

    return newReel;
  }, []);

  const updateVideoReel = useCallback(async (id: string, updates: Partial<VideoReel>): Promise<boolean> => {
    const currentReel = reelsRef.current.find((r) => r.id === id);
    if (!currentReel) return false;

    lastLocalWriteAtRef.current = Date.now();
    const updatedTarget: VideoReel = { ...currentReel, ...updates };
    const updatedList = reelsRef.current.map((reel) => (reel.id === id ? updatedTarget : reel));
    reelsRef.current = updatedList;
    setVideoReels(updatedList);

    try {
      saveVideoReelToStore(updatedTarget).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_REELS_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.warn('[ContentSync] Local storage write warning:', e);
    }

    setSyncStatus('syncing');
    try {
      await saveVideoReelToFirestore(updatedTarget);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
      return true;
    } catch (err: any) {
      console.error('[ContentSync] Cloud update failed for reel:', err);
      enqueuePendingAction({ type: 'save_reel', targetId: id, data: updatedTarget });
      setSyncStatus('offline');
      setSyncError(err?.message || 'Updated locally, queued for cloud sync');
      return true;
    }
  }, []);

  const deleteVideoReel = useCallback(async (id: string): Promise<boolean> => {
    lastLocalWriteAtRef.current = Date.now();
    const updatedList = reelsRef.current.filter((reel) => reel.id !== id);
    reelsRef.current = updatedList;
    setVideoReels(updatedList);

    try {
      deleteVideoReelFromStore(id).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_REELS_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.warn('[ContentSync] Local storage delete warning:', e);
    }

    setSyncStatus('syncing');
    try {
      await deleteVideoReelFromFirestore(id);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
      return true;
    } catch (err: any) {
      console.error('[ContentSync] Cloud delete failed for reel:', err);
      enqueuePendingAction({ type: 'delete_reel', targetId: id });
      setSyncStatus('offline');
      setSyncError(err?.message || 'Deleted locally, queued for cloud sync');
      return true;
    }
  }, []);

  const resetVideoReelsToDefault = useCallback(async (): Promise<boolean> => {
    lastLocalWriteAtRef.current = Date.now();
    const idsToDelete = reelsRef.current.map((r) => r.id);
    reelsRef.current = [];
    setVideoReels([]);

    try {
      localStorage.setItem(LOCAL_STORAGE_REELS_KEY, JSON.stringify([]));
      setLocalItem(STORAGE_KEYS.VIDEO_REELS, []);
    } catch (e) {
      console.warn('[ContentSync] Local storage clear warning:', e);
    }

    setSyncStatus('syncing');
    const results = await Promise.allSettled(idsToDelete.map((id) => deleteVideoReelFromFirestore(id)));
    let hadFailure = false;
    results.forEach((res, idx) => {
      if (res.status === 'rejected') {
        hadFailure = true;
        enqueuePendingAction({ type: 'delete_reel', targetId: idsToDelete[idx] });
      }
    });
    if (hadFailure) {
      setSyncStatus('offline');
    } else {
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
    }
    return true;
  }, []);

  const updateTikTokConfig = useCallback(async (updates: Partial<TikTokSectionConfig>): Promise<boolean> => {
    lastLocalWriteAtRef.current = Date.now();
    const updated = { ...tiktokConfigRef.current, ...updates };
    tiktokConfigRef.current = updated;
    setTiktokConfig(updated);

    try {
      saveTikTokConfigToStore(updated).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_TIKTOK_CONFIG_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('[ContentSync] Local storage write warning for tiktok config:', e);
    }

    setSyncStatus('syncing');
    try {
      await saveTikTokConfigToFirestore(updated);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
      return true;
    } catch (err: any) {
      console.error('[ContentSync] Cloud update failed for tiktok config:', err);
      enqueuePendingAction({ type: 'save_tiktok_config', targetId: 'tiktok_section', data: updated });
      setSyncStatus('offline');
      setSyncError(err?.message || 'Config updated locally, queued for cloud sync');
      return true;
    }
  }, []);

  const resetTikTokConfigToDefault = useCallback(async (): Promise<boolean> => {
    lastLocalWriteAtRef.current = Date.now();
    tiktokConfigRef.current = DEFAULT_TIKTOK_SECTION_CONFIG;
    setTiktokConfig(DEFAULT_TIKTOK_SECTION_CONFIG);

    try {
      saveTikTokConfigToStore(DEFAULT_TIKTOK_SECTION_CONFIG).catch(console.error);
      localStorage.setItem(LOCAL_STORAGE_TIKTOK_CONFIG_KEY, JSON.stringify(DEFAULT_TIKTOK_SECTION_CONFIG));
    } catch (e) {
      console.warn('[ContentSync] Local storage reset warning for tiktok config:', e);
    }

    setSyncStatus('syncing');
    try {
      await saveTikTokConfigToFirestore(DEFAULT_TIKTOK_SECTION_CONFIG);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      setSyncError(null);
      return true;
    } catch (err: any) {
      console.error('[ContentSync] Cloud reset tiktok config error:', err);
      setSyncStatus('offline');
      return true;
    }
  }, []);

  const clearAllContentState = useCallback(() => {
    lastLocalWriteAtRef.current = Date.now();
    servicesRef.current = [];
    galleryRef.current = [];
    reelsRef.current = [];
    setServices([]);
    setGalleryItems([]);
    setVideoReels([]);
    try {
      localStorage.setItem(LOCAL_STORAGE_SERVICES_KEY, '[]');
      localStorage.setItem(LOCAL_STORAGE_GALLERY_KEY, '[]');
      localStorage.setItem(LOCAL_STORAGE_REELS_KEY, '[]');
      setLocalItem(STORAGE_KEYS.SERVICES, []);
      setLocalItem(STORAGE_KEYS.GALLERY, []);
      setLocalItem(STORAGE_KEYS.VIDEO_REELS, []);
    } catch {
      // ignore
    }
  }, []);

  return (
    <AdminContentSyncContext.Provider
      value={{
        services,
        galleryItems,
        videoReels,
        tiktokConfig,
        syncStatus,
        isSyncing: syncStatus === 'syncing',
        lastSyncedAt,
        syncError,
        isCloudConnected,
        pendingSyncCount,
        addService,
        updateService,
        deleteService,
        addServiceImage,
        removeServiceImage,
        setServiceCoverImage,
        addServiceVideo,
        removeServiceVideo,
        resetServicesToDefault,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        resetGalleryToDefault,
        addVideoReel,
        updateVideoReel,
        deleteVideoReel,
        resetVideoReelsToDefault,
        updateTikTokConfig,
        resetTikTokConfigToDefault,
        forceRefreshFromCloud,
        retryPendingSync,
        clearAllContentState,
      }}
    >
      {children}
    </AdminContentSyncContext.Provider>
  );
};

export const useAdminContentSync = (): AdminContentSyncContextType => {
  const context = useContext(AdminContentSyncContext);
  if (!context) {
    throw new Error('useAdminContentSync must be used within an AdminContentSyncProvider');
  }
  return context;
};
