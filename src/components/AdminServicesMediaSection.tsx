import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Service, ServiceCategory } from '../types';
import { copyTextSafely } from '../utils/browserSafe';
import {
  Image as ImageIcon,
  Video,
  Plus,
  Upload,
  Link as LinkIcon,
  Check,
  Layers,
  Star,
  Edit3,
  ExternalLink,
  Sparkles,
  RefreshCw,
  Play,
  ArrowLeft,
  DollarSign,
  AlertCircle,
  SlidersHorizontal,
  ChevronLeft,
  LayoutGrid,
  ShieldCheck,
  Award,
  Search,
  Copy,
  X,
  Maximize2,
} from 'lucide-react';
import { AdminServiceModal } from './AdminServiceModal';
import { CloudSyncBadge } from './CloudSyncBadge';
import { HoldToDeleteButton } from './HoldToDeleteButton';
import { compressImageFileOrDataUrl } from '../utils/imageOptimizer';
import { CURATED_SERVICE_IMAGE_PRESETS } from '../data/curatedPresets';

interface AdminServicesMediaSectionProps {
  onBack?: () => void;
}

export const AdminServicesMediaSection: React.FC<AdminServicesMediaSectionProps> = ({ onBack }) => {
  const {
    services,
    addService,
    deleteService,
    updateService,
    addServiceImage,
    removeServiceImage,
    setServiceCoverImage,
    addServiceVideo,
    removeServiceVideo,
    resetServicesToDefault,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  const [selectedServiceId, setSelectedServiceId] = useState<string>(services[0]?.id || '');
  const [activeMediaTab, setActiveMediaTab] = useState<'photos' | 'videos' | 'details'>('photos');
  const [mobileView, setMobileView] = useState<'list' | 'detail'>('list');
  const [viewMode, setViewMode] = useState<'jumia' | 'studio'>('jumia');

  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState<Service | null>(null);
  const [serviceToDeleteId, setServiceToDeleteId] = useState<string | null>(null);

  const [quickPriceService, setQuickPriceService] = useState<Service | null>(null);
  const [quickPriceValue, setQuickPriceValue] = useState<number>(1500000);

  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);

  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [videoTitleInput, setVideoTitleInput] = useState('');
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [videoPlatformInput] = useState<'tiktok' | 'youtube' | 'mp4' | 'other'>('tiktok');

  const filteredServices = services.filter((srv) => {
    const matchesSearch =
      srv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (srv.tagline && srv.tagline.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (srv.shortDesc && srv.shortDesc.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (srv.features && srv.features.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesCategory = selectedCategoryFilter === 'all' || srv.category === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  const activeService = services.find((s) => s.id === selectedServiceId) || services[0];
  const [editTitle, setEditTitle] = useState(activeService?.title || '');
  const [editTagline, setEditTagline] = useState(activeService?.tagline || '');
  const [editShortDesc, setEditShortDesc] = useState(activeService?.shortDesc || '');
  const [editCategory, setEditCategory] = useState<ServiceCategory>(activeService?.category || 'tents');

  useEffect(() => {
    if (activeService) {
      setEditTitle(activeService.title);
      setEditTagline(activeService.tagline || '');
      setEditShortDesc(activeService.shortDesc || '');
      setEditCategory(activeService.category);
    }
  }, [selectedServiceId, activeService]);

  const processImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    if (!activeService) return;

    setIsUploadingPhoto(true);
    try {
      showToast('Optimizing Image...', 'Processing photo for high-speed cloud sync.', 'info');
      const compressedDataUrl = await compressImageFileOrDataUrl(file, 1280, 1280, 0.82);
      if (compressedDataUrl && activeService) {
        addServiceImage(activeService.id, compressedDataUrl);
        showToast('Image Uploaded & Synced', 'Photo optimized and synced live to cloud database.', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Upload Error', 'Failed to process image file.', 'error');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddImageUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrlInput.trim() || !activeService) return;
    addServiceImage(activeService.id, imageUrlInput.trim());
    setImageUrlInput('');
    showToast('Photo Added', 'New image added to catalog.', 'success');
  };

  const handleDuplicateService = (srv: Service) => {
    const clonedData = {
      title: `${srv.title} (Copy)`,
      tagline: srv.tagline ? `${srv.tagline} (Copy)` : '',
      shortDesc: srv.shortDesc || 'Professional event service by SBL Events.',
      fullDesc: srv.fullDesc || srv.shortDesc || 'Full professional event production service provided by SBL Events.',
      category: srv.category,
      basePrice: srv.basePrice || 1500000,
      priceUnit: srv.priceUnit || 'Event',
      capacityOrScale: srv.capacityOrScale || '500+ Guests',
      image: srv.image,
      features: srv.features ? [...srv.features] : ['Standard Rigging Setup'],
      galleryImages: srv.galleryImages ? [...srv.galleryImages] : [],
      videos: srv.videos ? [...srv.videos] : [],
      specs: srv.specs ? [...srv.specs] : [{ label: 'Standard', value: 'SBL Rigging Crew' }],
      packages: srv.packages ? [...srv.packages] : undefined,
      b2bAvailable: srv.b2bAvailable ?? true,
    };
    addService(clonedData);
    showToast('Service Cloned', `Created duplicate of "${srv.title}".`, 'success');
  };

  const openQuickPriceModal = (srv: Service) => {
    setQuickPriceService(srv);
    setQuickPriceValue(srv.basePrice || srv.packages?.[0]?.price || 1500000);
  };

  const saveQuickPrice = () => {
    if (!quickPriceService) return;
    updateService(quickPriceService.id, { basePrice: quickPriceValue });
    showToast('Price Updated', `${quickPriceService.title} updated to UGX ${quickPriceValue.toLocaleString()}`, 'success');
    setQuickPriceService(null);
  };

  const handleCopyImageLink = (url: string) => {
    void copyTextSafely(url);
    showToast('Link Copied', 'Image URL copied to clipboard.', 'info');
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoUrlInput.trim() || !activeService) return;

    let detectedPlatform: 'tiktok' | 'youtube' | 'mp4' | 'other' = videoPlatformInput;
    const urlLower = videoUrlInput.toLowerCase();
    if (urlLower.includes('tiktok.com')) detectedPlatform = 'tiktok';
    else if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) detectedPlatform = 'youtube';
    else if (urlLower.endsWith('.mp4')) detectedPlatform = 'mp4';

    addServiceVideo(activeService.id, {
      title: videoTitleInput.trim() || `${activeService.title} Video`,
      url: videoUrlInput.trim(),
      platform: detectedPlatform,
    });

    setVideoTitleInput('');
    setVideoUrlInput('');
    showToast('Video Attached', 'Video added to public marketplace showcase.', 'success');
  };

  const handleSaveService = (serviceData: Partial<Service>) => {
    if (serviceToEdit) {
      updateService(serviceToEdit.id, serviceData);
      showToast('Service Updated', `"${serviceData.title}" updated in cloud catalog.`, 'success');
    } else {
      addService(serviceData as any);
      showToast('Service Created', `"${serviceData.title}" published to catalog.`, 'success');
    }
    setIsServiceModalOpen(false);
  };

  const confirmDeleteService = () => {
    if (serviceToDeleteId) {
      const srv = services.find((s) => s.id === serviceToDeleteId);
      deleteService(serviceToDeleteId);
      showToast('Service Deleted', `"${srv?.title || 'Service'}" removed from catalog.`, 'info');
      setServiceToDeleteId(null);
    }
  };

  const handleSaveQuickInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeService) return;
    updateService(activeService.id, {
      title: editTitle,
      tagline: editTagline,
      shortDesc: editShortDesc,
      category: editCategory,
    });
    showToast('Quick Info Saved', 'Service title and description updated.', 'success');
  };

  const formatUGX = (val?: number) => `UGX ${(val || 0).toLocaleString()}`;

  const allImages = activeService ? [activeService.image, ...(activeService.galleryImages || [])].filter(Boolean) : [];
  const videos = activeService?.videos || [];

  return (
    <div className="space-y-6">
      {/* Top Banner / Controls */}
      <div className="bg-[#F9FBFF] p-5 rounded-2xl border border-[#5C6CA8]/20 space-y-4 shadow-[0_14px_40px_-18px_rgba(56,72,128,0.16)] text-[#18203B]">
        {onBack && (
          <div className="flex items-center justify-between border-b border-[#5C6CA8]/15 pb-3">
            <button
              type="button"
              onClick={onBack}
              className="btn-effect-magnetic-outline inline-flex items-center gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer group whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-[#4E458E] group-hover:-translate-x-1 transition-transform" />
              <span>Back to Overview</span>
            </button>
            <span className="text-xs text-[#566085] font-mono hidden sm:inline">Admin / Services &amp; Media</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#4E458E]" />
              <h2 className="text-lg font-bold text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                Service Media &amp; Catalog Manager
              </h2>
            </div>
            <p className="text-xs text-[#566085] mt-1">
              Real-time Firestore synchronizer: updates to images, prices, videos, or specs appear live for all visitors.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Cards vs Studio View Switcher */}
            <div className="flex items-center p-1 bg-[#EBF3FC] rounded-full border border-[#5C6CA8]/20">
              <button
                type="button"
                onClick={() => setViewMode('jumia')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'jumia'
                    ? 'bg-[#4E458E] text-white shadow-xs'
                    : 'text-[#566085] hover:text-[#18203B]'
                }`}
                title="View services as catalog cards"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cards View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('studio')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'studio'
                    ? 'bg-[#4E458E] text-white shadow-xs'
                    : 'text-[#566085] hover:text-[#18203B]'
                }`}
                title="Open uploader and multi-media editor"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Media Studio</span>
              </button>
            </div>

            <CloudSyncBadge compact={true} />

            <button
              type="button"
              onClick={() => {
                setServiceToEdit(null);
                setIsServiceModalOpen(true);
              }}
              className="btn-effect-shimmer px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Service</span>
            </button>

            <HoldToDeleteButton
              variant="peach"
              icon={<RefreshCw className="w-3.5 h-3.5" />}
              idleLabel="Hold to Clear All"
              holdingLabel="Clearing..."
              onConfirmDelete={resetServicesToDefault}
              title="Press and hold to clear all services from the catalogue"
            />
          </div>
        </div>

        {/* Search & Category Filter Toolbar */}
        <div className="pt-3 border-t border-[#5C6CA8]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#4E458E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services by title, specs, features..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] text-xs placeholder-[#566085]/60 focus:outline-hidden focus:border-[#4E458E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-[#566085] hover:text-[#18203B] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'tents', label: 'Tents' },
              { id: 'sound-mc', label: 'Sound' },
              { id: 'lighting', label: 'Lighting' },
              { id: 'screens', label: 'Screens' },
              { id: 'production', label: 'Production' },
              { id: 'restrooms', label: 'Restrooms' },
              { id: 'b2b-lending', label: 'B2B' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryFilter(cat.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap border ${
                  selectedCategoryFilter === cat.id
                    ? 'bg-[#4E458E] text-white border-[#4E458E] shadow-xs'
                    : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/20 hover:text-[#18203B] hover:bg-[#EBF3FC]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* VIEW 1: MARKETPLACE CARDS GRID (Strict 2-col layout) */}
      {viewMode === 'jumia' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-[#18203B] tracking-tight tabular-nums">
              Live Public Catalog · {filteredServices.length} Services
            </span>
            <span className="text-[11px] text-[#566085] font-mono hidden sm:inline">
              Changes sync live across guest &amp; B2B views
            </span>
          </div>

          <div className="max-w-4xl grid grid-cols-2 gap-3 sm:gap-4">
            {filteredServices.map((srv) => {
              const photoCount = (srv.galleryImages?.length || 0) + (srv.image ? 1 : 0);
              const videoCount = srv.videos?.length || 0;
              const basePrice = srv.basePrice || srv.packages?.[0]?.price || 1500000;
              const comparePrice = Math.round(basePrice * 1.2);

              return (
                <div
                  key={srv.id}
                  className="bg-[#F9FBFF] text-[#18203B] rounded-2xl border border-[#5C6CA8]/20 hover:border-[#4E458E]/45 shadow-[0_10px_28px_-16px_rgba(56,72,128,0.18)] hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col justify-between group"
                >
                  <div className="relative h-28 sm:h-36 w-full bg-[#DCEBF9] overflow-hidden">
                    <img
                      src={srv.image}
                      alt={srv.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                      onClick={() => setLightboxImageUrl(srv.image)}
                      title="Click to view full size"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/50 via-transparent to-transparent pointer-events-none" />

                    <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between gap-1 text-white text-[10px] font-semibold">
                      <span className="inline-flex items-center gap-1 drop-shadow-xs truncate">
                        <Award className="w-3 h-3 text-[#FCE4D8] shrink-0" />
                        <span className="truncate">SBL Gear</span>
                      </span>
                      <span className="font-mono tabular-nums drop-shadow-xs shrink-0">
                        {photoCount}P · {videoCount}V
                      </span>
                    </div>
                  </div>

                  <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                    <div>
                      <div className="flex items-center justify-between gap-1 text-[10px] font-medium text-[#566085] mb-0.5">
                        <span className="capitalize truncate">{srv.category.replace('-', ' ')}</span>
                        <span className="text-[#2B5C8F] font-semibold inline-flex items-center gap-0.5 whitespace-nowrap shrink-0">
                          <ShieldCheck className="w-3 h-3" /> Ready
                        </span>
                      </div>

                      <h3 className="font-extrabold text-[#18203B] text-xs sm:text-sm leading-snug line-clamp-2 group-hover:text-[#4E458E] transition-colors font-['Syne']">
                        {srv.title}
                      </h3>
                    </div>

                    <div className="pt-2 border-t border-[#5C6CA8]/15 space-y-1">
                      <div className="flex items-center justify-between gap-1.5 flex-wrap">
                        <div className="flex items-baseline gap-1.5 min-w-0">
                          <span className="text-xs sm:text-sm font-extrabold text-[#4E458E] font-mono tabular-nums tracking-tight whitespace-nowrap">
                            {formatUGX(basePrice)}
                          </span>
                          <span className="hidden sm:inline text-[10px] text-[#566085]/70 line-through font-mono tabular-nums">
                            {formatUGX(comparePrice)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => openQuickPriceModal(srv)}
                          className="btn-effect-peach px-2 py-0.5 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer whitespace-nowrap shrink-0"
                          title="Quickly adjust price"
                        >
                          <DollarSign className="w-2.5 h-2.5" />
                          <span>Price</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-[#5C6CA8]/15">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedServiceId(srv.id);
                          setViewMode('studio');
                          setMobileView('detail');
                        }}
                        className="tactile-pill-btn w-full font-bold text-[10px] sm:text-[11px] py-1.5 px-2 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                        title="Add photos, videos and links"
                      >
                        <ImageIcon className="w-3 h-3 shrink-0" />
                        <span>Media</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setServiceToEdit(srv);
                          setIsServiceModalOpen(true);
                        }}
                        className="btn-effect-glass-3d w-full font-bold text-[10px] sm:text-[11px] py-1.5 px-2 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                        title="Edit price and details"
                      >
                        <Edit3 className="w-3 h-3 text-[#4E458E] shrink-0" />
                        <span>Edit</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1.5 border-t border-[#5C6CA8]/12 text-[10px]">
                      <button
                        type="button"
                        onClick={() => handleDuplicateService(srv)}
                        className="text-[#566085] hover:text-[#18203B] font-semibold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                        title="Duplicate this service"
                      >
                        <Copy className="w-3 h-3 text-[#2B5C8F]" />
                        <span>Copy</span>
                      </button>

                      <HoldToDeleteButton
                        compact
                        idleLabel="Hold to Delete"
                        holdingLabel="Deleting..."
                        onConfirmDelete={() => {
                          deleteService(srv.id);
                          showToast('Service Deleted', `"${srv.title}" removed from catalog.`, 'info');
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredServices.length === 0 && (
            <div className="bg-[#F9FBFF] p-8 rounded-2xl border border-[#5C6CA8]/20 text-center space-y-3">
              <Layers className="w-8 h-8 text-[#4E458E] mx-auto" />
              <h4 className="text-[#18203B] font-bold text-sm">No Services Found</h4>
              <p className="text-xs text-[#566085] max-w-sm mx-auto">
                {searchQuery ? `No services match "${searchQuery}". Try a different keyword.` : 'No services in this category.'}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-bold text-[#4E458E] hover:underline cursor-pointer"
                >
                  Clear Search
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: STUDIO MEDIA & UPLOADER WORK AREA */}
      {viewMode === 'studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Side: Services List */}
          <div
            className={`lg:col-span-4 bg-[#F9FBFF] rounded-2xl border border-[#5C6CA8]/20 p-4 space-y-3 shadow-xs ${
              mobileView === 'detail' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="flex items-center justify-between px-2 pb-2 border-b border-[#5C6CA8]/15 text-xs font-bold text-[#566085]">
              <span className="tabular-nums">All Services ({filteredServices.length})</span>
              <button
                type="button"
                onClick={() => {
                  setServiceToEdit(null);
                  setIsServiceModalOpen(true);
                }}
                className="text-[#4E458E] hover:text-[#18203B] flex items-center gap-1 text-[11px] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>

            <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
              {filteredServices.map((srv) => {
                const isSelected = srv.id === selectedServiceId;
                const photoCount = (srv.galleryImages?.length || 0) + (srv.image ? 1 : 0);
                const videoCount = srv.videos?.length || 0;

                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => {
                      setSelectedServiceId(srv.id);
                      setMobileView('detail');
                    }}
                    className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-[#4E458E] border-[#4E458E] shadow-sm text-white'
                        : 'bg-[#F4F8FE] border-[#5C6CA8]/15 hover:border-[#4E458E]/40 text-[#18203B]'
                    }`}
                  >
                    <img
                      src={srv.image}
                      alt={srv.title}
                      referrerPolicy="no-referrer"
                      className={`w-12 h-12 rounded-lg object-cover shrink-0 border ${
                        isSelected ? 'border-white/30' : 'border-[#5C6CA8]/20'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <span
                        className={`text-[10px] font-semibold capitalize block ${
                          isSelected ? 'text-white/80' : 'text-[#566085]'
                        }`}
                      >
                        {srv.category.replace('-', ' ')}
                      </span>
                      <h4 className="font-bold text-xs truncate">{srv.title}</h4>
                      <p
                        className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                          isSelected ? 'text-[#FCE4D8] font-bold' : 'text-[#2B5C8F] font-semibold'
                        }`}
                      >
                        {formatUGX(srv.basePrice || srv.packages?.[0]?.price)}
                      </p>
                    </div>

                    <div
                      className={`text-[10px] font-mono tabular-nums shrink-0 text-right ${
                        isSelected ? 'text-white/90' : 'text-[#566085]'
                      }`}
                    >
                      <div>{photoCount} img</div>
                      <div>{videoCount} vid</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Side: Active Service Work Area */}
          <div
            className={`lg:col-span-8 bg-[#F9FBFF] rounded-2xl border border-[#5C6CA8]/20 p-4 sm:p-6 space-y-6 shadow-xs ${
              mobileView === 'list' ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* Mobile Back Button */}
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className="lg:hidden btn-effect-magnetic-outline inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4 text-[#4E458E]" />
              <span>Back to All Services ({services.length})</span>
            </button>

            {/* Active Service Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#5C6CA8]/15">
              <div>
                <div className="text-xs font-medium text-[#566085]">
                  <span>{activeService?.category?.replace('-', ' ')}</span>
                  {activeService?.basePrice ? (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-mono font-semibold text-[#2B5C8F] tabular-nums">
                        UGX {activeService.basePrice.toLocaleString()}{' '}
                        {activeService.priceUnit ? `/${activeService.priceUnit}` : ''}
                      </span>
                    </>
                  ) : null}
                </div>
                <h3 className="text-xl font-bold text-[#18203B] mt-1 font-['Syne'] tracking-[-0.02em]">
                  {activeService?.title}
                </h3>
                <p className="text-xs text-[#566085] line-clamp-1">{activeService?.tagline}</p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setServiceToEdit(activeService);
                    setIsServiceModalOpen(true);
                  }}
                  className="tactile-pill-btn px-4 py-2 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  title="Edit full service specifications, pricing, features and descriptions"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Edit Full Specs</span>
                </button>

                <button
                  type="button"
                  onClick={() => activeService && handleDuplicateService(activeService)}
                  className="btn-effect-glass-3d px-3.5 py-2 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  title="Duplicate this service"
                >
                  <Copy className="w-3.5 h-3.5 text-[#4E458E]" />
                  <span>Clone</span>
                </button>

                <button
                  type="button"
                  onClick={() => activeService && setServiceToDeleteId(activeService.id)}
                  className="btn-effect-peach px-3.5 py-2 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                  title="Delete this service"
                >
                  <span>Delete</span>
                </button>
              </div>
            </div>

            {/* Media & Details Switcher Tabs */}
            <div className="flex items-center gap-1 bg-[#EBF3FC] p-1 rounded-full border border-[#5C6CA8]/20 w-fit">
              <button
                onClick={() => setActiveMediaTab('photos')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeMediaTab === 'photos'
                    ? 'bg-[#4E458E] text-white shadow-xs'
                    : 'text-[#566085] hover:text-[#18203B]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span className="tabular-nums">Photos ({allImages.length})</span>
              </button>

              <button
                onClick={() => setActiveMediaTab('videos')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeMediaTab === 'videos'
                    ? 'bg-[#4E458E] text-white shadow-xs'
                    : 'text-[#566085] hover:text-[#18203B]'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span className="tabular-nums">Videos ({videos.length})</span>
              </button>

              <button
                onClick={() => setActiveMediaTab('details')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeMediaTab === 'details'
                    ? 'bg-[#4E458E] text-white shadow-xs'
                    : 'text-[#566085] hover:text-[#18203B]'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Quick Details</span>
              </button>
            </div>

            {/* TAB 1: PHOTOS & PICTURES */}
            {activeMediaTab === 'photos' && (
              <div className="space-y-6">
                {/* 1-Click Curated Presets Bar */}
                <div className="bg-[#F4F8FE] p-3.5 rounded-xl border border-[#5C6CA8]/20 space-y-2">
                  <span className="text-[11px] font-bold text-[#4E458E] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#B55432]" />
                    <span>1-Click Curated Photo Presets (Add to service gallery)</span>
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {CURATED_SERVICE_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => activeService && addServiceImage(activeService.id, preset.url)}
                        className="shrink-0 p-1.5 rounded-xl bg-white hover:bg-[#EFEAF9] border border-[#5C6CA8]/20 hover:border-[#4E458E]/40 transition-all cursor-pointer flex items-center gap-2 group"
                        title="Click to add this photo to service gallery"
                      >
                        <img
                          src={preset.url}
                          alt={preset.title}
                          className="w-8 h-8 rounded-lg object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="text-left">
                          <span className="text-[11px] font-bold text-[#18203B] block max-w-[100px] truncate group-hover:text-[#4E458E]">
                            {preset.title}
                          </span>
                          <span className="text-[10px] text-[#2B5C8F] font-semibold">+ Add Photo</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Add Photo Controls (2-col) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(true);
                    }}
                    onDragLeave={() => setIsDraggingPhoto(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) processImageFile(file);
                    }}
                    className={`p-4 rounded-xl border border-dashed text-center space-y-3 transition-all ${
                      isDraggingPhoto ? 'border-[#4E458E] bg-[#EFEAF9]/60' : 'border-[#5C6CA8]/30 bg-[#F4F8FE]'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-white border border-[#5C6CA8]/20 text-[#4E458E] flex items-center justify-center mx-auto">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#18203B]">
                        {isUploadingPhoto ? 'Optimizing photo...' : 'Upload or Drag Photo Here'}
                      </h4>
                      <p className="text-[11px] text-[#566085]">JPG, PNG, WebP automatically compressed for cloud</p>
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/*"
                      className="hidden"
                      id="service-file-upload"
                    />
                    <label
                      htmlFor="service-file-upload"
                      className="btn-effect-shimmer inline-flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choose Image File</span>
                    </label>
                  </div>

                  <form
                    onSubmit={handleAddImageUrl}
                    className="bg-[#F4F8FE] p-4 rounded-xl border border-[#5C6CA8]/20 space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-[#18203B]">
                        <LinkIcon className="w-3.5 h-3.5 text-[#4E458E]" />
                        <h4>Add Image by Web Link / URL</h4>
                      </div>
                      <p className="text-[11px] text-[#566085] mt-1">Paste public photo URL to add to gallery</p>
                    </div>

                    <div className="space-y-2">
                      <input
                        type="url"
                        placeholder="https://example.com/photo.jpg"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        className="w-full bg-white border border-[#5C6CA8]/20 rounded-xl p-2.5 text-xs text-[#18203B] placeholder-[#566085]/60 focus:outline-hidden focus:border-[#4E458E]"
                      />
                      <button
                        type="submit"
                        disabled={!imageUrlInput.trim()}
                        className="tactile-pill-btn w-full py-2 disabled:opacity-40 text-xs flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Photo Link</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Photo Gallery Grid (2-col) */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#566085] tabular-nums">
                    Current Attached Photos ({allImages.length})
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allImages.map((imgUrl, index) => {
                      const isCover = imgUrl === activeService?.image;

                      return (
                        <div
                          key={index}
                          className="rounded-xl overflow-hidden border border-[#5C6CA8]/20 bg-[#F4F8FE] group flex flex-col"
                        >
                          <div className="relative aspect-16/10 bg-[#DCEBF9] overflow-hidden">
                            <img
                              src={imgUrl}
                              alt={`${activeService?.title} ${index + 1}`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />

                            {isCover && (
                              <div className="absolute top-2 left-2 bg-white/95 text-[#4E458E] text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-[#5C6CA8]/25 flex items-center gap-1 shadow-xs">
                                <Star className="w-3 h-3 text-[#4E458E] fill-[#4E458E]" />
                                <span>Cover Image</span>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => setLightboxImageUrl(imgUrl)}
                              className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-[#18203B] hover:bg-white transition-colors shadow-xs cursor-pointer"
                              title="Zoom In"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="p-2.5 flex items-center justify-between gap-2 bg-[#F9FBFF] border-t border-[#5C6CA8]/15">
                            <div className="flex items-center gap-1.5">
                              {!isCover && (
                                <button
                                  type="button"
                                  onClick={() => activeService && setServiceCoverImage(activeService.id, imgUrl)}
                                  className="btn-effect-shimmer px-2.5 py-1 text-[10px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                  title="Set as Main Cover Photo"
                                >
                                  <Star className="w-3 h-3" />
                                  <span>Set Cover</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleCopyImageLink(imgUrl)}
                                className="btn-effect-magnetic-outline px-2.5 py-1 text-[10px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                title="Copy image link"
                              >
                                <Copy className="w-3 h-3 text-[#2B5C8F]" />
                                <span>Copy</span>
                              </button>
                            </div>

                            {allImages.length > 1 && (
                              <HoldToDeleteButton
                                compact
                                idleLabel="Hold to Delete"
                                holdingLabel="Deleting..."
                                onConfirmDelete={() => {
                                  if (!activeService) return;
                                  const galleryIdx = (activeService.galleryImages || []).indexOf(imgUrl);
                                  if (galleryIdx !== -1 && imgUrl !== activeService.image) {
                                    removeServiceImage(activeService.id, galleryIdx);
                                  } else {
                                    const remaining = allImages.filter((img) => img !== imgUrl);
                                    if (remaining[0]) {
                                      const nextGallery = (activeService.galleryImages || []).filter(
                                        (img) => img !== imgUrl && img !== remaining[0]
                                      );
                                      updateService(activeService.id, {
                                        image: remaining[0],
                                        galleryImages: nextGallery,
                                      });
                                      showToast('Photo Removed', 'Cover photo updated and removed image permanently.', 'info');
                                    }
                                  }
                                }}
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: VIDEOS & REELS */}
            {activeMediaTab === 'videos' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddVideo}
                  className="bg-[#F4F8FE] p-4 rounded-xl border border-[#5C6CA8]/20 space-y-4"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#18203B]">
                    <Video className="w-4 h-4 text-[#4E458E]" />
                    <h4>Attach Video (TikTok, YouTube, MP4)</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <label className="text-[11px] text-[#566085] font-semibold">Video Title / Caption</label>
                      <input
                        type="text"
                        placeholder="e.g. VIP Kwanjula Tent Drone Walkthrough"
                        value={videoTitleInput}
                        onChange={(e) => setVideoTitleInput(e.target.value)}
                        className="w-full bg-white border border-[#5C6CA8]/20 rounded-xl p-2.5 text-[#18203B] placeholder-[#566085]/60 focus:outline-hidden focus:border-[#4E458E]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-[#566085] font-semibold">Video Link / URL *</label>
                      <input
                        type="url"
                        required
                        placeholder="https://www.tiktok.com/@sblofficial92/video/..."
                        value={videoUrlInput}
                        onChange={(e) => setVideoUrlInput(e.target.value)}
                        className="w-full bg-white border border-[#5C6CA8]/20 rounded-xl p-2.5 text-[#18203B] placeholder-[#566085]/60 focus:outline-hidden focus:border-[#4E458E]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!videoUrlInput.trim()}
                      className="tactile-pill-btn px-5 py-2 disabled:opacity-40 text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Attach Video</span>
                    </button>
                  </div>
                </form>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#566085] tabular-nums">
                    Attached Videos ({videos.length})
                  </h4>

                  {videos.length === 0 ? (
                    <div className="bg-[#F4F8FE] p-8 rounded-xl border border-[#5C6CA8]/20 text-center space-y-2">
                      <Video className="w-8 h-8 text-[#566085] mx-auto" />
                      <p className="text-xs text-[#566085]">No videos attached to this service yet.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {videos.map((vid, vIdx) => (
                        <div
                          key={vIdx}
                          className="bg-[#F4F8FE] border border-[#5C6CA8]/20 rounded-xl p-3.5 flex items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-[#EFEAF9] border border-[#5C6CA8]/20 text-[#4E458E] flex items-center justify-center shrink-0">
                              <Play className="w-4 h-4 fill-[#4E458E]" />
                            </div>
                            <div className="min-w-0">
                              <h5 className="text-xs font-bold text-[#18203B] truncate">{vid.title}</h5>
                              <span className="text-[10px] text-[#566085] capitalize font-mono block mt-0.5">
                                {vid.platform}
                              </span>
                              <a
                                href={vid.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] text-[#2B5C8F] hover:underline flex items-center gap-1 mt-1 truncate font-semibold"
                              >
                                <span>Watch video</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>

                          <HoldToDeleteButton
                            compact
                            idleLabel="Hold to Delete"
                            holdingLabel="Deleting..."
                            onConfirmDelete={() =>
                              activeService && removeServiceVideo(activeService.id, vid.id || String(vIdx))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: QUICK DETAILS FORM */}
            {activeMediaTab === 'details' && (
              <form
                onSubmit={handleSaveQuickInfo}
                className="bg-[#F4F8FE] p-5 rounded-xl border border-[#5C6CA8]/20 space-y-4 text-xs"
              >
                <div className="flex items-center justify-between border-b border-[#5C6CA8]/15 pb-3">
                  <h4 className="font-bold text-[#18203B] text-sm font-['Syne']">Quick Service Information</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setServiceToEdit(activeService);
                      setIsServiceModalOpen(true);
                    }}
                    className="text-[#4E458E] hover:text-[#18203B] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Open Full Specifications Modal</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] text-[#566085] font-semibold">Service Title</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full bg-white border border-[#5C6CA8]/20 rounded-xl p-2.5 text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-[#566085] font-semibold">Category</label>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value as ServiceCategory)}
                      className="w-full bg-white border border-[#5C6CA8]/20 rounded-xl p-2.5 text-[#18203B] focus:outline-hidden focus:border-[#4E458E] cursor-pointer"
                    >
                      <option value="tents">Tents &amp; Canopies</option>
                      <option value="sound-mc">Public Address &amp; Sound</option>
                      <option value="lighting">Lighting &amp; Illumination</option>
                      <option value="screens">LED Screens &amp; Displays</option>
                      <option value="production">Full Event Production</option>
                      <option value="restrooms">Mobile Restrooms</option>
                      <option value="b2b-lending">Corporate / B2B Solutions</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[11px] text-[#566085] font-semibold">Tagline / Subheading</label>
                    <input
                      type="text"
                      value={editTagline}
                      onChange={(e) => setEditTagline(e.target.value)}
                      className="w-full bg-white border border-[#5C6CA8]/20 rounded-xl p-2.5 text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>

                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[11px] text-[#566085] font-semibold">Short Description</label>
                    <textarea
                      rows={3}
                      value={editShortDesc}
                      onChange={(e) => setEditShortDesc(e.target.value)}
                      className="w-full bg-white border border-[#5C6CA8]/20 rounded-xl p-2.5 text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="tactile-pill-btn py-2.5 px-6 text-xs flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Quick Info</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Admin Service Modal */}
      <AdminServiceModal
        service={serviceToEdit}
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        onSave={handleSaveService}
        formatUGX={(amount) => `UGX ${(amount || 0).toLocaleString()}`}
      />

      {/* QUICK PRICE ADJUSTER MODAL */}
      {quickPriceService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-xs">
          <div className="max-w-md w-full rounded-2xl p-6 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] space-y-4 shadow-[0_24px_80px_rgba(32,44,92,0.28)]">
            <div className="flex items-center justify-between border-b border-[#5C6CA8]/15 pb-3">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[#4E458E]" />
                <h3 className="text-base font-bold text-[#18203B] font-['Syne']">Quick Price Adjuster</h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickPriceService(null)}
                className="p-1.5 rounded-lg bg-[#EBF3FC] hover:bg-[#DCEBF9] text-[#566085] hover:text-[#18203B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <p className="text-xs text-[#566085] font-semibold mb-1 truncate">{quickPriceService.title}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-[#4E458E] font-bold">UGX</span>
                <input
                  type="number"
                  step="50000"
                  value={quickPriceValue}
                  onChange={(e) => setQuickPriceValue(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] font-mono tabular-nums font-bold text-lg focus:outline-hidden focus:border-[#4E458E]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[-500000, -100000, 100000, 500000, 1000000].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => setQuickPriceValue((prev) => Math.max(100000, prev + delta))}
                  className="btn-effect-magnetic-outline px-2.5 py-1 text-xs font-mono font-semibold tabular-nums cursor-pointer"
                >
                  {delta > 0 ? `+${delta / 1000}k` : `${delta / 1000}k`}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-[#5C6CA8]/15 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setQuickPriceService(null)}
                className="btn-effect-magnetic-outline px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveQuickPrice}
                className="tactile-pill-btn px-5 py-2 text-xs cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>Save Price</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX ZOOM MODAL */}
      {lightboxImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/75 backdrop-blur-md cursor-pointer"
          onClick={() => setLightboxImageUrl(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/30 shadow-2xl bg-[#F9FBFF]">
            <img
              src={lightboxImageUrl}
              alt="Zoomed Photo"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
            <button
              onClick={() => setLightboxImageUrl(null)}
              className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-[#18203B] hover:text-[#4E458E] border border-[#5C6CA8]/20 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Delete Service Confirmation Modal with HoldToDeleteButton */}
      {serviceToDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-xs">
          <div className="max-w-md w-full rounded-2xl p-6 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] space-y-4 shadow-[0_24px_80px_rgba(32,44,92,0.28)]">
            <div className="w-12 h-12 rounded-full bg-[#FCE4D8] border border-[#E89B82]/50 text-[#B55432] flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-[#18203B] font-['Syne']">
                Delete Service from Catalog?
              </h3>
              <p className="text-xs text-[#566085] leading-relaxed">
                This permanently removes the service from public catalog pages and booking checklists.
              </p>
            </div>

            <div className="pt-2 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setServiceToDeleteId(null)}
                className="btn-effect-magnetic-outline px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                Cancel &amp; Keep
              </button>
              <HoldToDeleteButton
                fullWidth
                idleLabel="Hold to Delete Service"
                holdingLabel="Deleting..."
                onConfirmDelete={confirmDeleteService}
                className="flex-1"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
