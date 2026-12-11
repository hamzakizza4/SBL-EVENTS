import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Service, ServiceCategory } from '../types';
import {
  X,
  ArrowLeft,
  Save,
  Layers,
  DollarSign,
  Tag,
  FileText,
  Image as ImageIcon,
  Plus,
  ShieldCheck,
  Sparkles,
  Upload,
  Eye,
  Check,
  Star,
  CheckCircle2,
  Info,
  ChevronRight,
  Award,
} from 'lucide-react';
import { compressImageFileOrDataUrl } from '../utils/imageOptimizer';
import { HoldToDeleteButton } from './HoldToDeleteButton';
import { sblMegaTentImg } from '../data/mockData';
import {
  CURATED_SERVICE_IMAGE_PRESETS,
  QUICK_FEATURE_SUGGESTIONS,
  QUICK_PRICE_PRESETS,
  QUICK_PRICE_UNITS,
  QUICK_CAPACITY_PRESETS,
} from '../data/curatedPresets';

interface AdminServiceModalProps {
  service?: Service | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Service, 'id'>, id?: string) => void;
  formatUGX: (amount: number) => string;
}

const CATEGORY_OPTIONS: { value: ServiceCategory; label: string }[] = [
  { value: 'tents', label: 'Tents & Canopies' },
  { value: 'sound-mc', label: 'Sound & Audio Production' },
  { value: 'lighting', label: 'Lighting & Special Effects' },
  { value: 'screens', label: 'LED Screens & Visuals' },
  { value: 'production', label: 'Full Production & Staging' },
  { value: 'restrooms', label: 'Luxury Mobile Restrooms' },
  { value: 'b2b-lending', label: 'B2B Wholesale Equipment Sub-Rental' },
];

export const AdminServiceModal: React.FC<AdminServiceModalProps> = ({
  service,
  isOpen,
  onClose,
  onSave,
  formatUGX,
}) => {
  const isEditing = !!service;

  const [activeTab, setActiveTab] = useState<'basics' | 'pricing' | 'features' | 'desc'>('basics');
  const [mobilePreviewMode, setMobilePreviewMode] = useState<'form' | 'preview'>('form');

  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('tents');
  const [basePrice, setBasePrice] = useState(2500000);
  const [priceUnit, setPriceUnit] = useState('per event');
  const [capacityOrScale, setCapacityOrScale] = useState('300 - 1,500 Guests');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [image, setImage] = useState('');
  const [features, setFeatures] = useState<string[]>([]);
  const [newFeatureInput, setNewFeatureInput] = useState('');
  const [b2bAvailable, setB2bAvailable] = useState(true);

  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (service) {
      setTitle(service.title);
      setTagline(service.tagline);
      setCategory(service.category);
      setBasePrice(service.basePrice || 0);
      setPriceUnit(service.priceUnit || 'per event');
      setCapacityOrScale(service.capacityOrScale || '');
      setShortDesc(service.shortDesc);
      setFullDesc(service.fullDesc);
      setImage(service.image);
      setFeatures(service.features ? [...service.features] : []);
      setB2bAvailable(service.b2bAvailable ?? true);
    } else {
      setTitle('');
      setTagline('');
      setCategory('tents');
      setBasePrice(3000000);
      setPriceUnit('per event');
      setCapacityOrScale('500 - 2,000 Guests');
      setShortDesc('');
      setFullDesc('');
      setImage(sblMegaTentImg);
      setFeatures([
        'Professional On-site Rigging Crew',
        'Certified Sound & Lighting Technicians',
        'Dual Generator Interlink Backup',
        'Free Kampala Delivery & Setup',
      ]);
      setB2bAvailable(true);
    }
    setNewFeatureInput('');
    setActiveTab('basics');
    setMobilePreviewMode('form');
  }, [service, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, title, tagline, category, basePrice, priceUnit, capacityOrScale, shortDesc, fullDesc, image, features, b2bAvailable]);

  const handleAddFeature = (featText?: string) => {
    const textToAdd = (featText || newFeatureInput).trim();
    if (!textToAdd) return;
    if (features.includes(textToAdd)) return;
    setFeatures([...features, textToAdd]);
    if (!featText) setNewFeatureInput('');
  };

  const handleRemoveFeature = (idx: number) => {
    setFeatures(features.filter((_, i) => i !== idx));
  };

  const processImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setIsUploading(true);
    try {
      const compressed = await compressImageFileOrDataUrl(file, 1280, 1280, 0.84);
      if (compressed) {
        setImage(compressed);
      }
    } catch (err) {
      console.error('Image compression error:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!title.trim()) {
      setActiveTab('basics');
      return;
    }

    const serviceData: Omit<Service, 'id'> = {
      title: title.trim(),
      tagline: tagline.trim() || 'Professional Event Infrastructure by SBL Events',
      category,
      basePrice: Math.max(0, Number(basePrice) || 0),
      priceUnit: priceUnit.trim() || 'per event',
      capacityOrScale: capacityOrScale.trim() || 'Custom Scale',
      shortDesc: shortDesc.trim() || `${title.trim()} delivered with commercial-grade engineering and setup.`,
      fullDesc:
        fullDesc.trim() ||
        `${title.trim()} - Complete event production infrastructure, certified installation, and dedicated technical crew.`,
      image: image.trim() || sblMegaTentImg,
      galleryImages: service?.galleryImages || [],
      videos: service?.videos || [],
      features: features.length > 0 ? features : ['Complete Professional Setup', 'Dedicated Crew Included'],
      specs: service?.specs || [
        { label: 'Engineering', value: 'Commercial Grade A' },
        { label: 'Power Backup', value: 'Dual Generator Interlink' },
      ],
      b2bAvailable,
    };

    onSave(serviceData, service?.id);
    onClose();
  };

  const getReadablePrice = (amt: number) => {
    if (amt >= 1000000000) {
      return `${(amt / 1000000000).toFixed(2)} Billion UGX`;
    }
    if (amt >= 1000000) {
      const millions = amt / 1000000;
      return `${Number.isInteger(millions) ? millions : millions.toFixed(1)} Million UGX`;
    }
    if (amt >= 1000) {
      return `${(amt / 1000).toFixed(0)}k UGX`;
    }
    return `${amt.toLocaleString()} UGX`;
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#18203B]/35 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-5xl bg-[#F9FBFF] border border-[#5C6CA8]/25 rounded-3xl shadow-[0_24px_80px_rgba(32,44,92,0.28)] text-[#18203B] overflow-hidden my-auto flex flex-col max-h-[94vh]"
        >
          {/* Header Bar */}
          <div className="p-4 sm:p-5 border-b border-[#5C6CA8]/15 bg-[#EBF3FC] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="btn-effect-magnetic-outline inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer group whitespace-nowrap shrink-0"
                title="Cancel & Close"
              >
                <ArrowLeft className="w-4 h-4 text-[#4E458E] group-hover:-translate-x-1 transition-transform" />
                <span>Back</span>
              </button>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-extrabold text-base sm:text-lg text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                    {isEditing ? 'Edit Service & Pricing' : 'Add New Event Service'}
                  </h3>
                  <span className="text-[11px] font-semibold text-[#4E458E]">
                    · {isEditing ? 'Live Edit Mode' : 'New Catalog Item'}
                  </span>
                </div>
                <p className="text-xs text-[#566085] truncate max-w-xs sm:max-w-md">
                  {isEditing
                    ? `Live synchronizing "${service?.title}" to public marketplace`
                    : 'Add gear, pricing, and specs to public catalog'}
                </p>
              </div>
            </div>

            {/* Mobile View Switcher (Editor vs Live Preview) */}
            <div className="flex items-center gap-2">
              <div className="lg:hidden flex items-center p-1 bg-white rounded-xl border border-[#5C6CA8]/20">
                <button
                  type="button"
                  onClick={() => setMobilePreviewMode('form')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mobilePreviewMode === 'form' ? 'bg-[#4E458E] text-white' : 'text-[#566085]'
                  }`}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setMobilePreviewMode('preview')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    mobilePreviewMode === 'preview' ? 'bg-[#4E458E] text-white' : 'text-[#566085]'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>Preview</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-white hover:bg-[#FCE4D8] border border-[#5C6CA8]/20 text-[#566085] hover:text-[#18203B] transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body: Two Column Studio on Desktop */}
          <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-0">
            {/* Left Column: Form Editor Controls */}
            <div
              className={`lg:col-span-7 flex flex-col border-r border-[#5C6CA8]/15 bg-[#F9FBFF] overflow-hidden ${
                mobilePreviewMode === 'preview' ? 'hidden lg:flex' : 'flex'
              }`}
            >
              {/* Navigation Tabs */}
              <div className="px-4 pt-3 pb-2 border-b border-[#5C6CA8]/15 bg-[#F4F8FE] flex items-center gap-1 overflow-x-auto shrink-0 no-scrollbar">
                {[
                  { id: 'basics', label: '1. Title & Media', Icon: Layers },
                  { id: 'pricing', label: '2. Pricing & Scale', Icon: DollarSign },
                  { id: 'features', label: '3. Features & Perks', Icon: Sparkles },
                  { id: 'desc', label: '4. Descriptions', Icon: FileText },
                ].map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id as any)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      activeTab === id
                        ? 'bg-[#4E458E] text-white shadow-xs'
                        : 'text-[#566085] hover:text-[#18203B] hover:bg-[#EBF3FC]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Form Content Area */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs">
                {/* TAB 1: TITLE, CATEGORY, & MEDIA */}
                {activeTab === 'basics' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block font-bold text-[#566085] mb-1">Service Title *</label>
                      <div className="relative">
                        <Layers className="absolute left-3 top-3 w-4 h-4 text-[#4E458E]" />
                        <input
                          type="text"
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] font-semibold focus:outline-hidden focus:border-[#4E458E] text-xs sm:text-sm"
                          placeholder="e.g. Mega Clear-Span Aluminium Tent (1,500 Pax)"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-[#566085] mb-1">Marketing Tagline</label>
                        <input
                          type="text"
                          value={tagline}
                          onChange={(e) => setTagline(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E] text-xs"
                          placeholder="e.g. German-Engineered Panoramic Luxury"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-[#566085] mb-1">Category *</label>
                        <div className="relative">
                          <Tag className="absolute left-3 top-2.5 w-4 h-4 text-[#4E458E]" />
                          <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E] text-xs cursor-pointer"
                          >
                            {CATEGORY_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Primary Cover Image & Picker */}
                    <div className="p-3.5 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label className="font-bold text-[#18203B] flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-[#4E458E]" />
                          <span>Primary Cover Photo *</span>
                        </label>

                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploading}
                          className="btn-effect-shimmer px-3 py-1.5 font-bold text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Upload className="w-3 h-3" />
                          <span>{isUploading ? 'Compressing...' : 'Upload from Device'}</span>
                        </button>
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileInputChange}
                        className="hidden"
                      />

                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        className={`p-3 rounded-xl border border-dashed transition-all ${
                          isDragging ? 'border-[#4E458E] bg-[#EFEAF9]/60' : 'border-[#5C6CA8]/30 bg-white'
                        }`}
                      >
                        <input
                          type="url"
                          value={image}
                          onChange={(e) => setImage(e.target.value)}
                          placeholder="Paste image link (https://...) or drop photo file here"
                          className="w-full px-3 py-2 rounded-lg bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] font-mono text-[11px] focus:outline-hidden focus:border-[#4E458E]"
                        />
                        <p className="text-[10px] text-[#566085] mt-1.5 text-center">
                          Drop any image from your computer to auto-optimize and preview immediately.
                        </p>
                      </div>

                      {/* Curated 1-Click Photo Presets (Strict 2-col grid) */}
                      <div>
                        <span className="text-[11px] font-bold text-[#566085] block mb-1.5">
                          Instant High-Res Curated Presets (1-Click Apply)
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                          {CURATED_SERVICE_IMAGE_PRESETS.map((preset) => {
                            const isSelected = image === preset.url;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => setImage(preset.url)}
                                className={`p-1.5 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#4E458E] border-[#4E458E] text-white'
                                    : 'bg-white border-[#5C6CA8]/20 hover:border-[#4E458E]/40 text-[#18203B]'
                                }`}
                              >
                                <img
                                  src={preset.url}
                                  alt={preset.title}
                                  className="w-9 h-9 rounded-lg object-cover shrink-0"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="truncate">
                                  <p className={`text-[11px] font-bold truncate ${isSelected ? 'text-white' : 'text-[#18203B]'}`}>
                                    {preset.title}
                                  </p>
                                  <span className={`text-[10px] capitalize ${isSelected ? 'text-white/80' : 'text-[#566085]'}`}>
                                    {preset.category}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('pricing')}
                        className="btn-effect-glass-3d px-4 py-2 font-bold flex items-center gap-1.5 cursor-pointer text-xs whitespace-nowrap"
                      >
                        <span>Next: Pricing &amp; Scale</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#4E458E]" />
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 2: PRICING & SCALE STUDIO */}
                {activeTab === 'pricing' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20 space-y-3">
                      <label className="block font-bold text-[#566085]">Base Price (UGX) *</label>

                      <div className="relative">
                        <DollarSign className="absolute left-3 top-3 w-5 h-5 text-[#4E458E]" />
                        <input
                          type="number"
                          min={0}
                          step={50000}
                          required
                          value={basePrice}
                          onChange={(e) => setBasePrice(Number(e.target.value))}
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] font-mono tabular-nums font-extrabold text-base sm:text-lg focus:outline-hidden focus:border-[#4E458E]"
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs bg-white p-2.5 rounded-xl border border-[#5C6CA8]/20">
                        <span className="text-[#566085]">Live Formatted:</span>
                        <span className="font-extrabold text-[#4E458E] font-mono tabular-nums">
                          {formatUGX(basePrice)} ({getReadablePrice(basePrice)})
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-[#566085] block mb-1.5">
                          Quick Price Increment / Decrement
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => setBasePrice(Math.max(0, basePrice - 500000))}
                            className="btn-effect-peach px-2.5 py-1 font-mono tabular-nums text-[11px] font-bold cursor-pointer"
                          >
                            - 500k
                          </button>
                          <button
                            type="button"
                            onClick={() => setBasePrice(basePrice + 500000)}
                            className="btn-effect-magnetic-outline px-2.5 py-1 font-mono tabular-nums text-[11px] font-bold cursor-pointer"
                          >
                            + 500k
                          </button>
                          <button
                            type="button"
                            onClick={() => setBasePrice(basePrice + 1000000)}
                            className="btn-effect-magnetic-outline px-2.5 py-1 font-mono tabular-nums text-[11px] font-bold cursor-pointer"
                          >
                            + 1.0M
                          </button>
                          <button
                            type="button"
                            onClick={() => setBasePrice(basePrice + 2500000)}
                            className="btn-effect-shimmer px-2.5 py-1 font-mono tabular-nums text-[11px] font-bold cursor-pointer"
                          >
                            + 2.5M
                          </button>
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-[#566085] block mb-1.5">
                          Preset Standard Quotes
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_PRICE_PRESETS.map((preset) => (
                            <button
                              key={preset.value}
                              type="button"
                              onClick={() => setBasePrice(preset.value)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold font-mono tabular-nums transition-all cursor-pointer border ${
                                basePrice === preset.value
                                  ? 'bg-[#4E458E] text-white border-[#4E458E] shadow-xs'
                                  : 'bg-white hover:bg-[#EBF3FC] text-[#566085] hover:text-[#18203B] border-[#5C6CA8]/20'
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-[#566085] mb-1">Pricing Unit *</label>
                        <input
                          type="text"
                          required
                          value={priceUnit}
                          onChange={(e) => setPriceUnit(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E] text-xs mb-1.5"
                          placeholder="e.g. per event"
                        />
                        <div className="flex flex-wrap gap-1">
                          {QUICK_PRICE_UNITS.map((unit) => (
                            <button
                              key={unit}
                              type="button"
                              onClick={() => setPriceUnit(unit)}
                              className={`text-[10px] px-2 py-0.5 rounded-md cursor-pointer transition-all ${
                                priceUnit === unit
                                  ? 'bg-[#4E458E] text-white font-bold'
                                  : 'bg-[#F4F8FE] text-[#566085] border border-[#5C6CA8]/20 hover:text-[#18203B]'
                              }`}
                            >
                              {unit}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-[#566085] mb-1">Capacity / Scale</label>
                        <input
                          type="text"
                          value={capacityOrScale}
                          onChange={(e) => setCapacityOrScale(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E] text-xs mb-1.5"
                          placeholder="e.g. 500 - 1,500 Guests"
                        />
                        <div className="flex flex-wrap gap-1">
                          {QUICK_CAPACITY_PRESETS.map((cap) => (
                            <button
                              key={cap}
                              type="button"
                              onClick={() => setCapacityOrScale(cap)}
                              className={`text-[10px] px-2 py-0.5 rounded-md cursor-pointer transition-all ${
                                capacityOrScale === cap
                                  ? 'bg-[#4E458E] text-white font-bold'
                                  : 'bg-[#F4F8FE] text-[#566085] border border-[#5C6CA8]/20 hover:text-[#18203B]'
                              }`}
                            >
                              {cap}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-[#2B5C8F] shrink-0" />
                        <div>
                          <h5 className="font-bold text-xs text-[#18203B]">B2B Wholesale Sub-Hire Eligible</h5>
                          <p className="text-[11px] text-[#566085]">
                            Allow peer event rental agencies to rent this gear.
                          </p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        id="service-b2b-eligible"
                        checked={b2bAvailable}
                        onChange={(e) => setB2bAvailable(e.target.checked)}
                        className="w-5 h-5 rounded-md accent-[#4E458E] cursor-pointer"
                      />
                    </div>

                    <div className="flex justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('basics')}
                        className="btn-effect-magnetic-outline px-3.5 py-1.5 font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('features')}
                        className="btn-effect-glass-3d px-4 py-2 font-bold flex items-center gap-1.5 cursor-pointer text-xs whitespace-nowrap"
                      >
                        <span>Next: Features &amp; Perks</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#4E458E]" />
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 3: FEATURES & PERKS */}
                {activeTab === 'features' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block font-bold text-[#566085] mb-1.5 tabular-nums">
                        Included Features ({features.length})
                      </label>

                      <div className="space-y-1.5 mb-3 max-h-48 overflow-y-auto pr-1">
                        {features.map((feat, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#2B5C8F] shrink-0" />
                              <span className="text-[#18203B] font-medium truncate">{feat}</span>
                            </span>
                            <HoldToDeleteButton
                              compact
                              variant="subtle"
                              holdDurationMs={700}
                              idleLabel="Hold"
                              holdingLabel="Del"
                              onConfirmDelete={() => handleRemoveFeature(idx)}
                            />
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newFeatureInput}
                          onChange={(e) => setNewFeatureInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddFeature();
                            }
                          }}
                          placeholder="Type custom feature and hit enter..."
                          className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] text-xs focus:outline-hidden focus:border-[#4E458E]"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddFeature()}
                          className="tactile-pill-btn px-4 py-2 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20">
                      <span className="text-[11px] font-bold text-[#4E458E] flex items-center gap-1.5 mb-2">
                        <Sparkles className="w-3.5 h-3.5 text-[#B55432]" />
                        <span>1-Click Popular Event Rental Perks</span>
                      </span>

                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_FEATURE_SUGGESTIONS.map((sugg) => {
                          const alreadyAdded = features.includes(sugg);
                          return (
                            <button
                              key={sugg}
                              type="button"
                              disabled={alreadyAdded}
                              onClick={() => handleAddFeature(sugg)}
                              className={`text-[11px] px-2.5 py-1 rounded-lg border flex items-center gap-1 transition-all cursor-pointer ${
                                alreadyAdded
                                  ? 'bg-[#EFEAF9] border-[#C3B4EE] text-[#4E458E] opacity-75'
                                  : 'bg-white hover:bg-[#EBF3FC] border-[#5C6CA8]/20 text-[#18203B]'
                              }`}
                            >
                              {alreadyAdded ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                <Plus className="w-3 h-3 text-[#4E458E]" />
                              )}
                              <span>{sugg}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('pricing')}
                        className="btn-effect-magnetic-outline px-3.5 py-1.5 font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('desc')}
                        className="btn-effect-glass-3d px-4 py-2 font-bold flex items-center gap-1.5 cursor-pointer text-xs whitespace-nowrap"
                      >
                        <span>Next: Descriptions</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#4E458E]" />
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 4: DESCRIPTIONS & SPECS */}
                {activeTab === 'desc' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block font-bold text-[#566085] mb-1">
                        Short Summary (Card Previews) *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={shortDesc}
                        onChange={(e) => setShortDesc(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E] text-xs"
                        placeholder="Concise 1-2 sentence overview for marketplace cards..."
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-[#566085] mb-1">
                        Full Technical Description (Booking &amp; Quote View) *
                      </label>
                      <textarea
                        rows={5}
                        required
                        value={fullDesc}
                        onChange={(e) => setFullDesc(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E] text-xs leading-relaxed"
                        placeholder="Detailed technical specifications, power requirements, wind rating, setup timeline..."
                      />
                    </div>

                    <div className="p-3 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs text-[#566085] flex items-start gap-2">
                      <Info className="w-4 h-4 text-[#2B5C8F] shrink-0 mt-0.5" />
                      <span>
                        Tip: Press{' '}
                        <kbd className="px-1.5 py-0.5 bg-white border border-[#5C6CA8]/25 rounded text-[#4E458E] font-mono text-[10px]">
                          Ctrl + Enter
                        </kbd>{' '}
                        anywhere to save immediately.
                      </span>
                    </div>

                    <div className="flex justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('features')}
                        className="btn-effect-magnetic-outline px-3.5 py-1.5 font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}
              </form>

              {/* Bottom Sticky Action Footer */}
              <div className="p-4 border-t border-[#5C6CA8]/15 bg-[#EBF3FC] flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-effect-magnetic-outline px-4 py-2 font-bold text-xs cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  className="tactile-pill-btn inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm cursor-pointer whitespace-nowrap"
                >
                  <Save className="w-4 h-4" />
                  <span>{isEditing ? 'Save Changes to Cloud' : 'Publish to Marketplace'}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Live Interactive Marketplace Card Preview */}
            <div
              className={`lg:col-span-5 bg-[#EBF3FC] p-4 sm:p-5 flex flex-col justify-between overflow-y-auto ${
                mobilePreviewMode === 'form' ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold text-[#566085] flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-[#4E458E]" />
                    <span>Live Public Card Preview</span>
                  </span>
                  <span className="text-[11px] text-[#2B5C8F] font-semibold">Live Reactive</span>
                </div>

                <div className="bg-[#F9FBFF] rounded-2xl overflow-hidden border border-[#5C6CA8]/20 shadow-sm transition-all">
                  <div className="relative aspect-16/10 bg-[#DCEBF9] overflow-hidden">
                    <img
                      src={image || sblMegaTentImg}
                      alt={title || 'Preview'}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#18203B]/55 via-transparent to-transparent pointer-events-none" />

                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-[#FCE4D8]" />
                        <span>SBL Official</span>
                      </span>
                      <span className="capitalize">{category.replace('-', ' ')}</span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div>
                      <h4 className="font-bold text-[#18203B] text-sm line-clamp-1 font-['Syne']">
                        {title || 'Service Title Preview'}
                      </h4>
                      <p className="text-[11px] text-[#566085] line-clamp-1">
                        {tagline || 'Marketing tagline will display here...'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-[#B55432]">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-[#F7B89B] text-[#B55432]" />
                        ))}
                      </div>
                      <span className="font-bold text-[#18203B] font-mono tabular-nums">5.0</span>
                      <span className="text-[#566085] text-[10px]">
                        · Verified Gear {b2bAvailable ? '· B2B Available' : ''}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[#5C6CA8]/15">
                      <div className="text-[10px] text-[#566085]">Price Quote</div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-extrabold text-[#4E458E] font-mono tabular-nums">
                          {formatUGX(basePrice)}
                        </span>
                        <span className="text-[11px] text-[#566085]">/{priceUnit || 'per event'}</span>
                      </div>
                      <span className="text-[10px] text-[#2B5C8F] font-semibold block mt-0.5">
                        Scale: {capacityOrScale || 'Custom event scale'}
                      </span>
                    </div>

                    {features.length > 0 && (
                      <div className="pt-2 border-t border-[#5C6CA8]/15 space-y-1">
                        <span className="text-[10px] font-bold text-[#566085] block tabular-nums">
                          Included Perks ({features.length})
                        </span>
                        <div className="space-y-1">
                          {features.slice(0, 3).map((feat, i) => (
                            <div key={i} className="text-[11px] text-[#18203B] flex items-center gap-1.5 truncate">
                              <CheckCircle2 className="w-3 h-3 text-[#2B5C8F] shrink-0" />
                              <span className="truncate">{feat}</span>
                            </div>
                          ))}
                          {features.length > 3 && (
                            <span className="text-[10px] text-[#4E458E] font-semibold pl-4 block tabular-nums">
                              + {features.length - 3} more included perks
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-xl bg-[#F9FBFF] border border-[#5C6CA8]/20 text-[11px] text-[#566085]">
                <span className="font-bold text-[#18203B] block mb-1">Instant Sync Guarantee</span>
                Changes saved here sync live to Cloud Firestore and update public service listings immediately.
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
