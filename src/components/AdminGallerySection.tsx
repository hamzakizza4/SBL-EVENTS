import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { GalleryItem } from '../types';
import {
  Camera,
  Plus,
  Trash2,
  Edit3,
  Film,
  MapPin,
  Users,
  Check,
  X,
  RefreshCw,
  Eye,
  Image as ImageIcon,
  ChevronLeft,
  ArrowLeft,
  AlertCircle,
  Upload,
  Search,
  Copy,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { compressImageFileOrDataUrl } from '../utils/imageOptimizer';
import { CloudSyncBadge } from './CloudSyncBadge';
import { HoldToDeleteButton } from './HoldToDeleteButton';
import {
  QUICK_UGANDAN_LOCATIONS,
  QUICK_EQUIPMENT_SUGGESTIONS,
  CURATED_SERVICE_IMAGE_PRESETS,
} from '../data/curatedPresets';

interface AdminGallerySectionProps {
  onBack?: () => void;
}

export const AdminGallerySection: React.FC<AdminGallerySectionProps> = ({ onBack }) => {
  const {
    galleryItems,
    addGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,
    resetGalleryToDefault,
    currentAdminUser,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<GalleryItem | null>(null);
  const [mobileModalTab, setMobileModalTab] = useState<'form' | 'preview'>('form');

  const defaultCover = CURATED_SERVICE_IMAGE_PRESETS[0]?.url || '';

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'weddings' | 'tents' | 'corporate' | 'concerts' | 'cultural'>('weddings');
  const [location, setLocation] = useState('');
  const [attendees, setAttendees] = useState('500+ Guests');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [badge, setBadge] = useState('Full Production');
  const [clientName, setClientName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [servicesInput, setServicesInput] = useState('Alpine Mega Tent, Line Array Audio, VIP Restrooms, Staging');
  const [photosInput, setPhotosInput] = useState('');

  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredGalleryItems = galleryItems.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.clientName && item.clientName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.servicesProvided && item.servicesProvided.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesCategory = selectedCategoryFilter === 'all' || item.category === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  const processImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setIsUploading(true);
    try {
      showToast('Optimizing Cover Image...', 'Compressing photo for instant cloud sync.', 'info');
      const compressedDataUrl = await compressImageFileOrDataUrl(file, 1280, 1280, 0.82);
      if (compressedDataUrl) {
        setImageUrl(compressedDataUrl);
        showToast('Image Ready', 'Photo compressed and ready to save.', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Upload Error', 'Failed to process image file.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCoverFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processImageFile(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processImageFile(file);
  };

  const resetForm = () => {
    setTitle('');
    setCategory('weddings');
    setLocation('Kampala (Serena / Kololo)');
    setAttendees('500+ Guests');
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setBadge('Full Production');
    setClientName('');
    setImageUrl(defaultCover);
    setVideoUrl('');
    setServicesInput('Clear-Span Mega Tent, Line Array Audio, VIP Restrooms, Staging');
    setPhotosInput('');
    setEditingItem(null);
    setMobileModalTab('form');
  };

  const openCreateModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const openEditModal = (item: GalleryItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setCategory((item.category as 'weddings' | 'tents' | 'corporate' | 'concerts' | 'cultural') || 'weddings');
    setLocation(item.location);
    setAttendees(item.attendees);
    setDate(item.date);
    setDescription(item.description);
    setBadge(item.badge || '');
    setClientName(item.clientName || '');
    setImageUrl(item.image);
    setVideoUrl(item.videoUrl || '');
    setServicesInput(item.servicesProvided ? item.servicesProvided.join(', ') : '');
    setPhotosInput(item.photos ? item.photos.join('\n') : '');
    setMobileModalTab('form');
    setIsAddModalOpen(true);
  };

  const handleDuplicateItem = (item: GalleryItem) => {
    const clonedData = {
      title: `${item.title} (Copy)`,
      category: item.category,
      location: item.location,
      attendees: item.attendees,
      date: 'Recent Event',
      description: item.description,
      badge: item.badge || 'Verified Rigging',
      clientName: item.clientName ? `${item.clientName} (Copy)` : undefined,
      postedBy: currentAdminUser?.name || 'Hamza Kizza (Major Admin)',
      image: item.image,
      videoUrl: item.videoUrl,
      servicesProvided: item.servicesProvided ? [...item.servicesProvided] : ['Full Rigging'],
      photos: item.photos ? [...item.photos] : undefined,
    };
    addGalleryItem(clonedData);
    showToast('Event Showcase Duplicated', `Created a copy of "${item.title}".`, 'success');
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      showToast('Validation Error', 'Please enter an event title.', 'warning');
      return;
    }
    if (!imageUrl.trim()) {
      showToast('Validation Error', 'Please provide a cover image URL or select a preset.', 'warning');
      return;
    }

    const servicesList = servicesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const photosList = photosInput
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);

    const itemData = {
      title: title.trim(),
      category,
      location: location.trim() || 'Kampala Venue',
      attendees: attendees.trim() || '500+ Guests',
      date: date.trim() || 'Recent Event',
      description: description.trim() || 'Full production setup completed successfully by SBL Events.',
      badge: badge.trim() || undefined,
      clientName: clientName.trim() || undefined,
      postedBy: currentAdminUser?.name || 'Hamza Kizza (Major Admin)',
      image: imageUrl.trim(),
      videoUrl: videoUrl.trim() || undefined,
      servicesProvided: servicesList.length > 0 ? servicesList : ['Full Production Rigging'],
      photos: photosList.length > 0 ? photosList : undefined,
    };

    if (editingItem) {
      updateGalleryItem(editingItem.id, itemData);
      showToast('Event Done Updated', `"${title}" was updated in the cloud gallery.`, 'success');
    } else {
      addGalleryItem(itemData);
      showToast('Event Done Added', `"${title}" was published to the cloud gallery.`, 'success');
    }

    setIsAddModalOpen(false);
  };

  const quickAddEquipment = (eqName: string) => {
    const current = servicesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!current.includes(eqName)) {
      setServicesInput([...current, eqName].join(', '));
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-[#F9FBFF] p-5 sm:p-6 rounded-3xl border border-[#5C6CA8]/20 space-y-4 shadow-[0_18px_40px_-24px_rgba(56,72,128,0.22)]">
        {onBack && (
          <div className="flex items-center justify-between border-b border-[#5C6CA8]/14 pb-3">
            <button
              type="button"
              onClick={onBack}
              className="btn-effect-magnetic-outline inline-flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer group whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 text-[#4E458E] group-hover:-translate-x-1 transition-transform" />
              <span>Back to Overview</span>
            </button>
            <span className="text-xs text-[#566085] font-mono hidden sm:inline">Admin / Events Done Showcase</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#4E458E]" />
              <h2 className="text-lg sm:text-xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                Events Done &amp; Portfolio Showcase
              </h2>
            </div>
            <p className="text-xs text-[#566085] mt-1">
              Cloud-persisted gallery showcasing Kwanjula ceremonies, mega weddings, concerts, and state galas.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap shrink-0">
            <CloudSyncBadge compact={true} />

            <button
              type="button"
              onClick={resetGalleryToDefault}
              className="btn-effect-glass-3d px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Clear all gallery showcase items"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#4E458E]" />
              <span>Clear All</span>
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="tactile-pill-btn px-4 py-2 text-xs flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Post New Event Done</span>
            </button>
          </div>
        </div>

        {/* Search & Category Filter Toolbar */}
        <div className="pt-3 border-t border-[#5C6CA8]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#4E458E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search showcase by title, venue, couple, or gear..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs placeholder-[#566085]/60 focus:outline-none focus:border-[#4E458E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-[#566085] hover:text-[#18203B] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'weddings', label: 'Weddings' },
              { id: 'tents', label: 'Tents' },
              { id: 'corporate', label: 'Corporate' },
              { id: 'concerts', label: 'Concerts' },
              { id: 'cultural', label: 'Cultural' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap border ${
                  selectedCategoryFilter === cat.id
                    ? 'bg-[#273668] text-white border-[#273668]'
                    : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Events Done (Compact 2-at-a-time) */}
      <div className="max-w-4xl grid grid-cols-2 gap-3 sm:gap-4">
        {filteredGalleryItems.map((item) => (
          <div
            key={item.id}
            className="bg-[#F9FBFF] text-[#18203B] rounded-2xl border border-[#5C6CA8]/20 hover:border-[#4E458E]/40 shadow-[0_10px_28px_-16px_rgba(56,72,128,0.2)] hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col justify-between group relative"
          >
            <div className="relative h-28 sm:h-36 w-full bg-[#EBF3FC] overflow-hidden">
              <img
                src={item.image}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/55 via-transparent to-transparent pointer-events-none" />

              <div className="absolute top-2 right-2 flex items-center gap-1 z-10 text-[10px] text-white font-semibold">
                <span className="bg-[#18203B]/70 px-2 py-0.5 rounded capitalize">
                  {item.category}
                </span>
                {item.videoUrl && (
                  <span className="bg-[#4E458E]/90 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                    <Film className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>

              <div className="absolute bottom-1.5 left-2 bg-white/92 text-[#18203B] text-[10px] font-semibold px-2 py-0.5 rounded z-10 flex items-center gap-1">
                <Users className="w-2.5 h-2.5 text-[#4E458E]" />
                <span>{item.attendees}</span>
              </div>
            </div>

            <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <h3 className="font-extrabold text-[#18203B] text-xs sm:text-sm leading-snug line-clamp-2 group-hover:text-[#4E458E] transition-colors font-['Syne']">
                  {item.title}
                </h3>

                <div className="flex items-center justify-between text-[11px] text-[#566085] mt-1 gap-1">
                  <span className="flex items-center gap-1 font-medium truncate">
                    <MapPin className="w-3 h-3 text-[#4E458E] shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </span>
                  <span className="text-[10px] text-[#566085] font-mono tabular-nums shrink-0">
                    {item.date || 'Recent'}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#5C6CA8]/14 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="flex-1 btn-effect-shimmer font-bold text-[10px] sm:text-[11px] py-1.5 px-2.5 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDuplicateItem(item)}
                  className="p-1.5 rounded-lg bg-[#EBF3FC] hover:bg-[#DCEBF9] text-[#2B5C8F] transition-colors cursor-pointer shrink-0"
                  title="Duplicate / clone this showcase event"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setItemToDelete(item)}
                  className="p-1.5 rounded-lg bg-[#FCE4D8] hover:bg-[#FAD3BE] text-[#B55432] transition-colors cursor-pointer shrink-0"
                  title="Remove from public showcase"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredGalleryItems.length === 0 && (
        <div className="bg-[#F9FBFF] p-8 rounded-3xl border border-[#5C6CA8]/20 text-center space-y-3">
          <Camera className="w-8 h-8 text-[#4E458E] mx-auto" />
          <h4 className="text-[#18203B] font-bold text-sm">No Showcase Events Found</h4>
          <p className="text-xs text-[#566085] max-w-sm mx-auto">
            {searchQuery
              ? `No events match "${searchQuery}". Try a different keyword.`
              : 'Start posting completed event setups to build your portfolio.'}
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

      {/* DUAL-PANE STUDIO MODAL */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#18203B]/45 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="max-w-5xl w-full rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/25 text-[#18203B] shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)] overflow-hidden my-auto flex flex-col max-h-[94vh]"
            >
              <div className="p-4 sm:p-5 border-b border-[#5C6CA8]/14 bg-gradient-to-r from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8] flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="btn-effect-magnetic-outline inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer group"
                    title="Back"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#4E458E] group-hover:-translate-x-1 transition-transform" />
                    <span>Back</span>
                  </button>
                  <div>
                    <h3 className="font-extrabold text-base sm:text-lg text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                      {editingItem ? 'Edit Event Done' : 'Post New Event Done to Gallery'}
                    </h3>
                    <p className="text-xs text-[#566085]">Live synchronizing to public portfolio</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="lg:hidden flex items-center p-1 bg-white/80 rounded-xl border border-[#5C6CA8]/18">
                    <button
                      type="button"
                      onClick={() => setMobileModalTab('form')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        mobileModalTab === 'form' ? 'bg-[#273668] text-white' : 'text-[#566085]'
                      }`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileModalTab('preview')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                        mobileModalTab === 'preview' ? 'bg-[#273668] text-white' : 'text-[#566085]'
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>Preview</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="p-2 rounded-xl bg-white/80 hover:bg-white border border-[#5C6CA8]/18 text-[#566085] hover:text-[#18203B] cursor-pointer"
                    title="Close (Esc)"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-0">
                <form
                  onSubmit={handleSave}
                  className={`lg:col-span-7 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs border-r border-[#5C6CA8]/14 bg-[#F9FBFF] ${
                    mobileModalTab === 'preview' ? 'hidden lg:block' : 'block'
                  }`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="space-y-1 md:col-span-2">
                      <label className="font-semibold text-[#566085]">Event Title *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Royal Kwanjula Ceremony & Alpine Mega Tent"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs sm:text-sm font-semibold focus:outline-none focus:border-[#4E458E]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-[#566085]">Category *</label>
                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as 'weddings' | 'tents' | 'corporate' | 'concerts' | 'cultural')
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E] cursor-pointer"
                      >
                        <option value="weddings">Weddings &amp; Kwanjula</option>
                        <option value="tents">Mega Tents &amp; Structures</option>
                        <option value="corporate">Corporate Galas &amp; Expos</option>
                        <option value="concerts">Concerts &amp; Festivals</option>
                        <option value="cultural">Cultural Ceremonies</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-[#566085]">Client / Couple Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Dr. Kato & Florence"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E]"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="font-semibold text-[#566085]">Location / Venue</label>
                      <input
                        type="text"
                        placeholder="e.g. Masaka Golf Course Arena"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E] mb-1.5"
                      />
                      <div className="flex flex-wrap gap-1">
                        {QUICK_UGANDAN_LOCATIONS.map((loc) => (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => setLocation(loc)}
                            className={`text-[11px] px-2 py-0.5 rounded-md cursor-pointer transition-all border ${
                              location === loc
                                ? 'bg-[#273668] text-white border-[#273668] font-bold'
                                : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                            }`}
                          >
                            {loc}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-[#566085]">Attendees / Scale</label>
                      <input
                        type="text"
                        placeholder="e.g. 1,200 Guests"
                        value={attendees}
                        onChange={(e) => setAttendees(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E] mb-1.5"
                      />
                      <div className="flex flex-wrap gap-1">
                        {['300+ Guests', '500+ Guests', '1,200+ Guests', '2,500+ Guests', '5,000+ Stadium'].map((att) => (
                          <button
                            key={att}
                            type="button"
                            onClick={() => setAttendees(att)}
                            className={`text-[11px] px-2 py-0.5 rounded-md cursor-pointer border ${
                              attendees === att
                                ? 'bg-[#4E458E] text-white border-[#4E458E] font-bold'
                                : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                            }`}
                          >
                            {att}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-[#566085]">Event Date / Season</label>
                      <input
                        type="text"
                        placeholder="e.g. August 2026"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E]"
                      />
                    </div>

                    {/* Cover Photo Upload & Presets */}
                    <div className="space-y-2 md:col-span-2 p-3.5 rounded-2xl bg-[#F4F8FE]">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-[#18203B] flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-[#4E458E]" />
                          <span>Cover Photo *</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploading}
                          className="btn-effect-peach text-xs px-3 py-1 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Upload className="w-3 h-3" />
                          <span>{isUploading ? 'Compressing...' : 'Upload File'}</span>
                        </button>
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleCoverFileUpload}
                      />

                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        className={`p-2 rounded-xl border border-dashed transition-all ${
                          isDragging ? 'border-[#4E458E] bg-[#EFEAF9]' : 'border-[#5C6CA8]/25 bg-white'
                        }`}
                      >
                        <input
                          type="text"
                          required
                          placeholder="Paste image URL or select bundled preset below"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-white text-[#18203B] text-xs focus:outline-none font-mono"
                        />
                      </div>

                      <div>
                        <span className="text-[11px] font-semibold text-[#566085] block mb-1">
                          1-Click Bundled Photo Presets:
                        </span>
                        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                          {CURATED_SERVICE_IMAGE_PRESETS.slice(0, 6).map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setImageUrl(preset.url)}
                              className={`shrink-0 p-1.5 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
                                imageUrl === preset.url
                                  ? 'border-[#4E458E] bg-[#EFEAF9] text-[#18203B]'
                                  : 'border-[#5C6CA8]/18 bg-white text-[#18203B]'
                              }`}
                            >
                              <img
                                src={preset.url}
                                alt={preset.title}
                                className="w-7 h-7 rounded-lg object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <span className="text-[11px] font-semibold max-w-[85px] truncate">{preset.title}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="font-semibold text-[#566085]">Equipment Deployed (Comma separated)</label>
                      <input
                        type="text"
                        placeholder="Mega Tent, LED Screens, Line Array Sound, Luxury Restrooms"
                        value={servicesInput}
                        onChange={(e) => setServicesInput(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E] mb-1.5"
                      />
                      <div className="flex flex-wrap gap-1">
                        {QUICK_EQUIPMENT_SUGGESTIONS.map((eq) => (
                          <button
                            key={eq}
                            type="button"
                            onClick={() => quickAddEquipment(eq)}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-[#F4F8FE] hover:bg-[#EFEAF9] text-[#566085] hover:text-[#18203B] border border-[#5C6CA8]/18 cursor-pointer flex items-center gap-1"
                          >
                            <Plus className="w-2.5 h-2.5 text-[#4E458E]" />
                            <span>{eq}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="font-semibold text-[#566085]">Event Description / Highlights</label>
                      <textarea
                        rows={3}
                        placeholder="Describe the venue staging, audio clarity, and marquee rigging..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E]"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="font-semibold text-[#566085]">Video / TikTok URL (Optional)</label>
                      <input
                        type="url"
                        placeholder="https://www.tiktok.com/@sbleventsug/..."
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] text-xs focus:outline-none focus:border-[#4E458E]"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#5C6CA8]/14 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="btn-effect-magnetic-outline py-2.5 px-4 font-semibold text-xs cursor-pointer whitespace-nowrap"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="tactile-pill-btn py-2.5 px-6 text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-4 h-4" />
                      <span>{editingItem ? 'Save Changes' : 'Publish Showcase'}</span>
                    </button>
                  </div>
                </form>

                {/* Right Column: Live Preview */}
                <div
                  className={`lg:col-span-5 bg-[#F4F8FE] p-4 sm:p-5 flex flex-col justify-between overflow-y-auto ${
                    mobileModalTab === 'form' ? 'hidden lg:flex' : 'flex'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-[#4E458E] flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Live Showcase Card Preview</span>
                      </span>
                      <span className="text-[11px] font-mono text-[#2B5C8F]">Live Preview</span>
                    </div>

                    <div className="bg-white text-[#18203B] rounded-2xl border border-[#5C6CA8]/20 overflow-hidden shadow-sm">
                      <div className="relative aspect-[16/10] bg-[#EBF3FC] overflow-hidden">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={title || 'Event Preview'}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-[#566085]">
                            Select a cover image
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/65 via-transparent to-transparent pointer-events-none" />
                        <div className="absolute top-2.5 left-3 text-white text-[11px] font-bold uppercase tracking-wider">
                          Official SBL
                        </div>
                        <div className="absolute bottom-2.5 left-3 bg-white/90 text-[#18203B] text-xs font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Users className="w-3 h-3 text-[#4E458E]" />
                          <span>{attendees || '500+ Guests'}</span>
                        </div>
                      </div>

                      <div className="p-4 space-y-2">
                        <h4 className="font-extrabold text-[#18203B] text-sm line-clamp-1">
                          {title || 'Event Title Preview'}
                        </h4>
                        <div className="flex items-center justify-between text-xs text-[#566085]">
                          <span className="flex items-center gap-1 font-medium truncate max-w-[65%]">
                            <MapPin className="w-3 h-3 text-[#4E458E] shrink-0" />
                            <span className="truncate">{location || 'Masaka Arena'}</span>
                          </span>
                          {clientName && (
                            <span className="text-xs font-semibold text-[#18203B] truncate max-w-[35%]">
                              {clientName}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#566085] line-clamp-2">
                          {description || 'Event description will display here...'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-3.5 rounded-xl bg-white border border-[#5C6CA8]/16 text-xs text-[#566085]">
                    <span className="font-bold text-[#18203B] block mb-0.5">Cloud Persistence</span>
                    Saved showcase events publish live to the visitor gallery and sync to Cloud Firestore.
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal (Hold-to-Delete) */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md">
          <div className="max-w-md w-full rounded-3xl p-6 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] space-y-4 shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)]">
            <div className="w-12 h-12 rounded-full bg-[#FCE4D8] text-[#B55432] flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-[#18203B] font-['Syne']">
                Delete Showcase Event?
              </h3>
              <p className="text-xs text-[#566085] leading-relaxed">
                Press and hold below to remove <strong className="text-[#18203B]">"{itemToDelete.title}"</strong> from the public gallery showcase.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="btn-effect-magnetic-outline px-4 py-2 font-semibold text-xs cursor-pointer whitespace-nowrap"
              >
                Cancel &amp; Keep
              </button>
              <HoldToDeleteButton
                onConfirmDelete={() => {
                  deleteGalleryItem(itemToDelete.id);
                  showToast('Gallery Item Deleted', `Removed "${itemToDelete.title}" from showcase.`, 'info');
                  setItemToDelete(null);
                }}
                holdDurationMs={1100}
                idleLabel="Hold to Delete Event"
                holdingLabel="Removing"
                variant="danger"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
