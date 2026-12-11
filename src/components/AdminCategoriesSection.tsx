import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Check,
  X,
  Heart,
  Building2,
  Music,
  Church,
  PartyPopper,
  Sparkles,
  Trophy,
  Truck,
  Briefcase,
  Flag,
  Star,
  Radio,
  Users,
  Tent,
  Layers,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Copy,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Package,
  Wrench,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EventCategoryItem } from '../types';
import { HoldToDeleteButton } from './HoldToDeleteButton';

interface AdminCategoriesSectionProps {
  onSelectCategoryFilter?: (slug: string) => void;
  onBack?: () => void;
}

const AVAILABLE_ICONS: { name: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { name: 'Heart', label: 'Weddings & Romance', icon: Heart },
  { name: 'Building2', label: 'Corporate & Business', icon: Building2 },
  { name: 'Music', label: 'Concerts & Festivals', icon: Music },
  { name: 'Church', label: 'Religious & Crusades', icon: Church },
  { name: 'PartyPopper', label: 'Parties & Banquets', icon: PartyPopper },
  { name: 'Tent', label: 'Tents & Outdoor', icon: Tent },
  { name: 'Sparkles', label: 'VIP & Luxury', icon: Sparkles },
  { name: 'Trophy', label: 'Sports & Tournaments', icon: Trophy },
  { name: 'Truck', label: 'B2B & Dry Hire', icon: Truck },
  { name: 'Briefcase', label: 'Conferences & AGMs', icon: Briefcase },
  { name: 'Users', label: 'Community & Rallies', icon: Users },
  { name: 'Star', label: 'Featured Events', icon: Star },
  { name: 'Radio', label: 'Broadcast & Media', icon: Radio },
  { name: 'Flag', label: 'State & Diplomatic', icon: Flag },
];

// Preserve schema keys for Firestore compatibility while styling in Powder Blue, Lavender & Sunset Peach
const COLOR_THEMES: { id: EventCategoryItem['color']; label: string; bg: string; text: string; border: string; badgeBg: string }[] = [
  { id: 'rose', label: 'Sunset Peach', bg: 'bg-[#FCE4D8]', text: 'text-[#B55432]', border: 'border-[#F7B89B]/60', badgeBg: 'bg-[#FCE4D8]' },
  { id: 'blue', label: 'Powder Blue', bg: 'bg-[#EBF3FC]', text: 'text-[#2B5C8F]', border: 'border-[#9CC8EC]/60', badgeBg: 'bg-[#EBF3FC]' },
  { id: 'amber', label: 'Warm Apricot', bg: 'bg-[#FDF0E7]', text: 'text-[#A65332]', border: 'border-[#F7B89B]/60', badgeBg: 'bg-[#FDF0E7]' },
  { id: 'emerald', label: 'Sky Mist', bg: 'bg-[#E4F2FC]', text: 'text-[#245582]', border: 'border-[#9CC8EC]/55', badgeBg: 'bg-[#E4F2FC]' },
  { id: 'purple', label: 'Soft Lavender', bg: 'bg-[#EFEAF9]', text: 'text-[#4E458E]', border: 'border-[#C3B4EE]/60', badgeBg: 'bg-[#EFEAF9]' },
  { id: 'indigo', label: 'Periwinkle', bg: 'bg-[#EAE7FB]', text: 'text-[#393C7A]', border: 'border-[#B0A8E8]/60', badgeBg: 'bg-[#EAE7FB]' },
  { id: 'cyan', label: 'Glacier Blue', bg: 'bg-[#E6F1FC]', text: 'text-[#2B5C8F]', border: 'border-[#9CC8EC]/60', badgeBg: 'bg-[#E6F1FC]' },
  { id: 'slate', label: 'Cloud Slate', bg: 'bg-[#F4F8FE]', text: 'text-[#566085]', border: 'border-[#5C6CA8]/25', badgeBg: 'bg-[#F4F8FE]' },
];

export const AdminCategoriesSection: React.FC<AdminCategoriesSectionProps> = ({ onSelectCategoryFilter, onBack }) => {
  const {
    eventCategories,
    addEventCategory,
    updateEventCategory,
    deleteEventCategory,
    toggleEventCategoryStatus,
    resetEventCategoriesToDefault,
    bookings,
    services,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<EventCategoryItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isModalOpen) setIsModalOpen(false);
        if (deleteConfirmId) setDeleteConfirmId(null);
        if (resetConfirmOpen) setResetConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, deleteConfirmId, resetConfirmOpen]);

  const [formData, setFormData] = useState<{
    name: string;
    slug: string;
    description: string;
    iconName: string;
    badge: string;
    color: EventCategoryItem['color'];
    targetScale: string;
    defaultPackageEstimate: number | string;
    recommendedServices: string[];
    rentalChecklist: string[];
    checklistInput: string;
    active: boolean;
  }>({
    name: '',
    slug: '',
    description: '',
    iconName: 'Heart',
    badge: '',
    color: 'rose',
    targetScale: '',
    defaultPackageEstimate: '',
    recommendedServices: [],
    rentalChecklist: [],
    checklistInput: '',
    active: true,
  });

  const stats = useMemo(() => {
    const total = eventCategories.length;
    const active = eventCategories.filter((c) => c.active).length;
    const totalBookingsCount = bookings.length;

    const categoryBookingCounts: Record<string, number> = {};
    bookings.forEach((b) => {
      const typeKey = (b.eventType || '').toLowerCase();
      categoryBookingCounts[typeKey] = (categoryBookingCounts[typeKey] || 0) + 1;
    });

    return {
      total,
      active,
      inactive: total - active,
      totalBookingsCount,
      categoryBookingCounts,
    };
  }, [eventCategories, bookings]);

  const filteredCategories = useMemo(() => {
    return eventCategories.filter((cat) => {
      const matchesSearch =
        cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cat.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cat.badge && cat.badge.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (cat.description && cat.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        cat.recommendedServices.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        statusFilter === 'all' ? true : statusFilter === 'active' ? cat.active : !cat.active;

      return matchesSearch && matchesStatus;
    });
  }, [eventCategories, searchQuery, statusFilter]);

  const handleOpenCreateModal = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      iconName: 'Heart',
      badge: 'Popular Setup',
      color: 'rose',
      targetScale: '200 - 1,000+ Guests',
      defaultPackageEstimate: 5000000,
      recommendedServices: services.slice(0, 3).map((s) => s.title),
      rentalChecklist: [
        'High-capacity clear-span marquee',
        'Intelligent ambient uplighting',
        'Line-array acoustic sound system',
        'Silent backup diesel generator',
      ],
      checklistInput: '',
      active: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (category: EventCategoryItem) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      iconName: category.iconName || 'Heart',
      badge: category.badge || '',
      color: category.color || 'blue',
      targetScale: category.targetScale || '',
      defaultPackageEstimate: category.defaultPackageEstimate || '',
      recommendedServices: category.recommendedServices || [],
      rentalChecklist: category.rentalChecklist || [],
      checklistInput: '',
      active: category.active ?? true,
    });
    setIsModalOpen(true);
  };

  const handleCloneCategory = (category: EventCategoryItem) => {
    setEditingCategory(null);
    setFormData({
      name: `${category.name} (Copy)`,
      slug: `${category.slug}_copy`,
      description: category.description,
      iconName: category.iconName,
      badge: category.badge ? `${category.badge}` : 'Custom Category',
      color: category.color,
      targetScale: category.targetScale || '',
      defaultPackageEstimate: category.defaultPackageEstimate || '',
      recommendedServices: [...category.recommendedServices],
      rentalChecklist: [...(category.rentalChecklist || [])],
      checklistInput: '',
      active: true,
    });
    setIsModalOpen(true);
  };

  const handleToggleServiceRecommendation = (serviceTitle: string) => {
    setFormData((prev) => {
      const exists = prev.recommendedServices.includes(serviceTitle);
      return {
        ...prev,
        recommendedServices: exists
          ? prev.recommendedServices.filter((s) => s !== serviceTitle)
          : [...prev.recommendedServices, serviceTitle],
      };
    });
  };

  const handleAddChecklistItem = () => {
    if (!formData.checklistInput.trim()) return;
    setFormData((prev) => ({
      ...prev,
      rentalChecklist: [...prev.rentalChecklist, prev.checklistInput.trim()],
      checklistInput: '',
    }));
  };

  const handleRemoveChecklistItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      rentalChecklist: prev.rentalChecklist.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const slugFormatted = formData.slug.trim()
      ? formData.slug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_')
      : formData.name.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_');

    const estimateNum = formData.defaultPackageEstimate
      ? Number(String(formData.defaultPackageEstimate).replace(/[^0-9]/g, ''))
      : undefined;

    if (editingCategory) {
      updateEventCategory(editingCategory.id, {
        name: formData.name.trim(),
        slug: slugFormatted,
        description: formData.description.trim(),
        iconName: formData.iconName,
        badge: formData.badge.trim() || undefined,
        color: formData.color,
        targetScale: formData.targetScale.trim() || undefined,
        defaultPackageEstimate: estimateNum,
        recommendedServices: formData.recommendedServices,
        rentalChecklist: formData.rentalChecklist,
        active: formData.active,
      });
    } else {
      addEventCategory({
        name: formData.name.trim(),
        slug: slugFormatted,
        description: formData.description.trim(),
        iconName: formData.iconName,
        badge: formData.badge.trim() || undefined,
        color: formData.color,
        targetScale: formData.targetScale.trim() || undefined,
        defaultPackageEstimate: estimateNum,
        recommendedServices: formData.recommendedServices,
        rentalChecklist: formData.rentalChecklist,
        active: formData.active,
        order: eventCategories.length + 1,
      });
    }

    setIsModalOpen(false);
  };

  const renderCategoryIcon = (iconName: string, className?: string) => {
    const iconObj = AVAILABLE_ICONS.find((i) => i.name === iconName) || AVAILABLE_ICONS[0];
    const IconComp = iconObj.icon;
    return <IconComp className={className || 'w-5 h-5'} />;
  };

  const getColorClasses = (color: EventCategoryItem['color']) => {
    return COLOR_THEMES.find((c) => c.id === color) || COLOR_THEMES[1];
  };

  const formatUGX = (amount?: number) => {
    if (!amount) return 'UGX Custom';
    return `UGX ${amount.toLocaleString()}`;
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Metric Strip */}
      <div className="p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-[0_18px_40px_-24px_rgba(56,72,128,0.22)] space-y-5">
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
            <span className="text-xs text-[#566085] font-mono hidden sm:inline">Admin / Categories</span>
          </div>
        )}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4E458E]">
              <Layers className="w-4 h-4" />
              <span>Catalog &amp; Bookings Architecture</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold font-['Syne'] text-[#18203B] tracking-[-0.02em]">
              Event Categories Management
            </h2>
            <p className="text-xs sm:text-sm text-[#566085] leading-relaxed">
              Create and organize bespoke event categories (Weddings, Corporate Galas, Concerts, Church Crusades) for booking forms and equipment fleets.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="btn-effect-glass-3d px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Clear all custom categories"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#4E458E]" />
              <span>Clear All</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="tactile-pill-btn px-5 py-2.5 text-xs sm:text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Category</span>
            </button>
          </div>
        </div>

        {/* Metrics Grid (Strict 2-at-a-time) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-5 border-t border-[#5C6CA8]/14">
          <div className="p-4 rounded-2xl bg-[#F4F8FE] space-y-0.5">
            <span className="text-xs font-semibold text-[#566085] block">Total Event Categories</span>
            <span className="text-2xl font-extrabold font-mono tabular-nums text-[#18203B]">{stats.total}</span>
          </div>
          <div className="p-4 rounded-2xl bg-[#EFEAF9]/70 space-y-0.5">
            <span className="text-xs font-semibold text-[#566085] block">Active in Booking Modal</span>
            <span className="text-2xl font-extrabold font-mono tabular-nums text-[#4E458E]">{stats.active}</span>
          </div>
          <div className="p-4 rounded-2xl bg-[#EBF3FC] space-y-0.5">
            <span className="text-xs font-semibold text-[#566085] block">Linked System Bookings</span>
            <span className="text-2xl font-extrabold font-mono tabular-nums text-[#2B5C8F]">{stats.totalBookingsCount}</span>
          </div>
          <div className="p-4 rounded-2xl bg-[#FCE4D8]/70 space-y-0.5">
            <span className="text-xs font-semibold text-[#566085] block">Fleet Rental Services</span>
            <span className="text-2xl font-extrabold font-mono tabular-nums text-[#B55432]">{services.length}</span>
          </div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#4E458E]" />
          <input
            type="text"
            placeholder="Search categories by name, code, badge, or equipment..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-[#5C6CA8]/22 text-xs text-[#18203B] placeholder:text-[#566085]/60 focus:outline-none focus:border-[#4E458E]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-[#566085] hover:text-[#18203B] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full bg-[#F4F8FE] border border-[#5C6CA8]/18 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'all' ? 'bg-[#273668] text-white' : 'text-[#566085] hover:text-[#18203B]'
              }`}
            >
              All ({eventCategories.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'active' ? 'bg-[#273668] text-white' : 'text-[#566085] hover:text-[#18203B]'
              }`}
            >
              Active ({stats.active})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'inactive' ? 'bg-[#273668] text-white' : 'text-[#566085] hover:text-[#18203B]'
              }`}
            >
              Inactive ({stats.inactive})
            </button>
          </div>
        </div>
      </div>

      {/* Categories Cards Grid (Strict 2-at-a-time) */}
      {filteredCategories.length === 0 ? (
        <div className="p-12 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#EFEAF9] flex items-center justify-center mx-auto text-[#4E458E]">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#18203B]">No Event Categories Found</h3>
          <p className="text-xs text-[#566085] max-w-sm mx-auto">
            Try adjusting your search filter or create a new category to organize your event catalog.
          </p>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="tactile-pill-btn px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Event Category</span>
          </button>
        </div>
      ) : (
        <div className="max-w-4xl grid grid-cols-2 gap-3 sm:gap-4">
          {filteredCategories.map((cat) => {
            const colorMeta = getColorClasses(cat.color);
            const linkedBookings =
              (stats.categoryBookingCounts[cat.slug.toLowerCase()] || 0) +
              (stats.categoryBookingCounts[cat.name.toLowerCase()] || 0);

            return (
              <div
                key={cat.id}
                className="rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] p-3.5 sm:p-4 text-[#18203B] space-y-2.5 flex flex-col justify-between hover:border-[#4E458E]/40 transition-all shadow-[0_10px_28px_-18px_rgba(56,72,128,0.2)]"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-9 h-9 rounded-xl ${colorMeta.bg} ${colorMeta.text} flex items-center justify-center shrink-0`}>
                        {renderCategoryIcon(cat.iconName, 'w-4 h-4')}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-xs sm:text-sm text-[#18203B] font-['Syne'] leading-tight truncate">
                          {cat.name}
                        </h3>
                        <span className="font-mono text-[10px] text-[#566085] block truncate">
                          {cat.slug}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleEventCategoryStatus(cat.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors shrink-0 cursor-pointer whitespace-nowrap ${
                        cat.active
                          ? 'bg-[#EBF3FC] text-[#2B5C8F]'
                          : 'bg-[#F4F8FE] text-[#566085]'
                      }`}
                      title={cat.active ? 'Click to deactivate in booking modal' : 'Click to activate'}
                    >
                      {cat.active ? 'Active' : 'Archived'}
                    </button>
                  </div>

                  {/* Unboxed inline metadata line */}
                  <div className="flex items-center gap-1.5 text-[11px] text-[#566085] flex-wrap">
                    {cat.targetScale && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3 text-[#4E458E]" />
                        <span>{cat.targetScale}</span>
                      </span>
                    )}
                    {cat.defaultPackageEstimate ? (
                      <>
                        {cat.targetScale && <span aria-hidden="true">·</span>}
                        <span className="font-mono tabular-nums font-bold text-[#18203B]">
                          {formatUGX(cat.defaultPackageEstimate)}
                        </span>
                      </>
                    ) : null}
                  </div>

                  <p className="text-[11px] text-[#566085] leading-snug line-clamp-2">
                    {cat.description || 'No description provided.'}
                  </p>
                </div>

                {/* Bottom Actions & Linked Bookings */}
                <div className="pt-4 border-t border-[#5C6CA8]/14 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-[#566085]">
                      <Calendar className="w-3.5 h-3.5 text-[#4E458E]" />
                      <span>Linked Bookings:</span>
                      <span className="font-mono font-bold text-[#18203B] tabular-nums">
                        {linkedBookings}
                      </span>
                    </div>

                    {onSelectCategoryFilter && linkedBookings > 0 && (
                      <button
                        type="button"
                        onClick={() => onSelectCategoryFilter(cat.slug)}
                        className="text-xs text-[#4E458E] hover:text-[#18203B] font-bold inline-flex items-center gap-0.5 transition-colors cursor-pointer"
                      >
                        <span>Filter Bookings</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(cat)}
                      className="btn-effect-magnetic-outline px-4 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#4E458E]" />
                      <span>Edit Category</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCloneCategory(cat)}
                        className="p-2 rounded-xl border border-[#5C6CA8]/18 bg-white hover:bg-[#EBF3FC] text-[#566085] hover:text-[#18203B] transition-colors cursor-pointer"
                        title="Clone Category as Template"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(cat.id)}
                        className="p-2 rounded-xl border border-[#F7B89B]/60 bg-[#FCE4D8] text-[#B55432] hover:bg-[#FAD3BE] transition-colors cursor-pointer"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: CREATE / EDIT EVENT CATEGORY */}
      <AnimatePresence>
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl w-full rounded-3xl overflow-hidden border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)] my-8 flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 bg-gradient-to-r from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8] border-b border-[#5C6CA8]/14 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="btn-effect-magnetic-outline px-2.5 py-1.5 flex items-center gap-1 text-xs font-semibold cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#4E458E]" />
                    <span>Back</span>
                  </button>
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-white text-[#4E458E]">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold font-['Syne'] text-[#18203B]">
                        {editingCategory ? `Edit Category: ${editingCategory.name}` : 'Create New Event Category'}
                      </h3>
                      <p className="text-xs text-[#566085]">
                        Configure category details and recommended fleet equipment.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-[#566085] hover:text-[#18203B] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto text-xs bg-[#F9FBFF]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-bold text-[#18203B] flex items-center justify-between">
                      <span>Category Name *</span>
                      <span className="text-[11px] text-[#566085] font-normal">e.g. Church Crusades</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Weddings & Kwanjula, Corporate Expos"
                      value={formData.name}
                      onChange={(e) => {
                        const newName = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          name: newName,
                          slug: editingCategory ? prev.slug : newName.toLowerCase().replace(/[^a-z0-9_-]/g, '_'),
                        }));
                      }}
                      className="w-full bg-white border border-[#5C6CA8]/22 rounded-xl p-3 text-[#18203B] placeholder-[#566085]/60 focus:outline-none focus:border-[#4E458E] font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-[#18203B] flex items-center justify-between">
                      <span>URL Code / Slug *</span>
                      <span className="text-[11px] text-[#566085] font-normal">System identifier</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. crusades, sports_tournament"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '_') })}
                      className="w-full bg-white border border-[#5C6CA8]/22 rounded-xl p-3 text-[#18203B] placeholder-[#566085]/60 focus:outline-none focus:border-[#4E458E] font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-bold text-[#18203B] block">Visual Icon</label>
                    <div className="grid grid-cols-7 gap-1.5 p-2 rounded-xl bg-[#F4F8FE] max-h-28 overflow-y-auto">
                      {AVAILABLE_ICONS.map((iconItem) => {
                        const isSelected = formData.iconName === iconItem.name;
                        const IconComponent = iconItem.icon;
                        return (
                          <button
                            key={iconItem.name}
                            type="button"
                            onClick={() => setFormData({ ...formData, iconName: iconItem.name })}
                            className={`p-2 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#273668] text-white shadow-sm'
                                : 'text-[#566085] hover:bg-white hover:text-[#18203B]'
                            }`}
                            title={iconItem.label}
                          >
                            <IconComponent className="w-4 h-4" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-[#18203B] block">Badge Accent Style</label>
                    <div className="grid grid-cols-4 gap-1.5 p-2 rounded-xl bg-[#F4F8FE]">
                      {COLOR_THEMES.map((item) => {
                        const isSelected = formData.color === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setFormData({ ...formData, color: item.id })}
                            className={`p-2 rounded-lg text-center font-bold text-[11px] transition-all border cursor-pointer ${
                              isSelected
                                ? 'bg-[#273668] text-white border-[#273668] shadow-sm'
                                : `${item.bg} ${item.text} ${item.border}`
                            }`}
                          >
                            {item.label.split(' ')[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="font-bold text-[#18203B] block">Highlight Badge</label>
                    <input
                      type="text"
                      placeholder="e.g. High Demand, VIP"
                      value={formData.badge}
                      onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                      className="w-full bg-white border border-[#5C6CA8]/22 rounded-xl p-2.5 text-[#18203B] placeholder-[#566085]/60 focus:outline-none focus:border-[#4E458E]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-[#18203B] block">Target Scale / Guests</label>
                    <input
                      type="text"
                      placeholder="e.g. 500 - 3,000+ Guests"
                      value={formData.targetScale}
                      onChange={(e) => setFormData({ ...formData, targetScale: e.target.value })}
                      className="w-full bg-white border border-[#5C6CA8]/22 rounded-xl p-2.5 text-[#18203B] placeholder-[#566085]/60 focus:outline-none focus:border-[#4E458E]"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="font-bold text-[#18203B] block">Package Estimate (UGX)</label>
                    <input
                      type="number"
                      placeholder="e.g. 6500000"
                      value={formData.defaultPackageEstimate}
                      onChange={(e) => setFormData({ ...formData, defaultPackageEstimate: e.target.value })}
                      className="w-full bg-white border border-[#5C6CA8]/22 rounded-xl p-2.5 text-[#18203B] placeholder-[#566085]/60 focus:outline-none focus:border-[#4E458E] font-mono tabular-nums"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-[#18203B] block">Category Description &amp; Production Scope</label>
                  <textarea
                    rows={3}
                    placeholder="Describe typical client requirements, setup considerations, and recommended production tier..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-white border border-[#5C6CA8]/22 rounded-xl p-3 text-[#18203B] placeholder-[#566085]/60 focus:outline-none focus:border-[#4E458E] leading-relaxed resize-none"
                  />
                </div>

                <div className="space-y-2 pt-2 border-t border-[#5C6CA8]/14">
                  <label className="font-bold text-[#18203B] flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-[#4E458E]" />
                      <span>Recommended Fleet &amp; Rentals</span>
                    </span>
                    <span className="text-[11px] text-[#566085]">Click to select equipment</span>
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-3 rounded-2xl bg-[#F4F8FE] max-h-40 overflow-y-auto">
                    {services.map((srv) => {
                      const isSelected = formData.recommendedServices.includes(srv.title);
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => handleToggleServiceRecommendation(srv.title)}
                          className={`p-2 rounded-xl text-left transition-colors flex items-center justify-between text-xs border cursor-pointer ${
                            isSelected
                              ? 'bg-[#273668] border-[#273668] text-white font-bold'
                              : 'bg-white border-[#5C6CA8]/18 text-[#18203B] hover:bg-[#EFEAF9]/60'
                          }`}
                        >
                          <span className="truncate pr-2">{srv.title}</span>
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                              isSelected ? 'bg-white border-white text-[#273668]' : 'border-[#5C6CA8]/30'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Rigging & Dispatch Checklist */}
                <div className="space-y-2 pt-2 border-t border-[#5C6CA8]/14">
                  <label className="font-bold text-[#18203B] flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-[#2B5C8F]" />
                      <span>Dispatch &amp; Rigging Checklist</span>
                    </span>
                    <span className="text-[11px] text-[#566085]">Required items for crew</span>
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add preparation item (e.g. 100kVA Generator, Crystal Chandeliers...)"
                      value={formData.checklistInput}
                      onChange={(e) => setFormData({ ...formData, checklistInput: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddChecklistItem();
                        }
                      }}
                      className="flex-1 bg-white border border-[#5C6CA8]/22 rounded-xl p-2.5 text-[#18203B] placeholder-[#566085]/60 focus:outline-none focus:border-[#4E458E]"
                    />
                    <button
                      type="button"
                      onClick={handleAddChecklistItem}
                      className="btn-effect-shimmer px-4 py-2.5 text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      Add Item
                    </button>
                  </div>

                  {formData.rentalChecklist.length > 0 && (
                    <div className="space-y-1.5 p-3 rounded-xl bg-[#F4F8FE] max-h-32 overflow-y-auto">
                      {formData.rentalChecklist.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-white text-[#18203B] text-xs">
                          <span className="flex items-center gap-2 truncate pr-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#4E458E] shrink-0" />
                            <span className="truncate">{item}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveChecklistItem(idx)}
                            className="text-[#566085] hover:text-[#B55432] p-1 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Active Toggle */}
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F4F8FE]">
                  <div>
                    <span className="font-bold text-[#18203B] block">Category Status</span>
                    <span className="text-[11px] text-[#566085]">
                      Visible in public booking modal and catalog filters when active.
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.active}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-[#D6DCF0] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4E458E]" />
                  </label>
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#5C6CA8]/14">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="btn-effect-magnetic-outline px-4 py-2.5 font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back / Cancel</span>
                  </button>
                  <button
                    type="submit"
                    className="tactile-pill-btn px-6 py-2.5 flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-4 h-4" />
                    <span>{editingCategory ? 'Save Changes' : 'Create Category'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: DELETE CONFIRMATION (Hold-to-Delete) */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDeleteConfirmId(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full rounded-3xl p-6 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] space-y-4 shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-12 rounded-full bg-[#FCE4D8] text-[#B55432] flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>

              <div className="text-center space-y-1">
                <h3 className="text-lg font-bold text-[#18203B] font-['Syne']">Delete Event Category?</h3>
                <p className="text-xs text-[#566085]">
                  Existing bookings retain their records, but this category will be removed from the catalog.
                </p>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="btn-effect-magnetic-outline px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
                <HoldToDeleteButton
                  onConfirmDelete={() => {
                    deleteEventCategory(deleteConfirmId);
                    setDeleteConfirmId(null);
                  }}
                  holdDurationMs={1100}
                  idleLabel="Hold to Delete Category"
                  holdingLabel="Deleting"
                  variant="danger"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: RESET DEFAULTS CONFIRMATION */}
      <AnimatePresence>
        {resetConfirmOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md"
            onClick={(e) => {
              if (e.target === e.currentTarget) setResetConfirmOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full rounded-3xl p-6 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] space-y-4 shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-12 rounded-full bg-[#EFEAF9] text-[#4E458E] flex items-center justify-center mx-auto">
                <RotateCcw className="w-6 h-6" />
              </div>

              <div className="text-center space-y-1">
                <h3 className="text-lg font-bold text-[#18203B] font-['Syne']">Clear All Categories?</h3>
                <p className="text-xs text-[#566085]">
                  Removes all event categories from the catalogue so you can build fresh ones from scratch.
                </p>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(false)}
                  className="btn-effect-magnetic-outline px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Keep Current</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetEventCategoriesToDefault();
                    setResetConfirmOpen(false);
                  }}
                  className="btn-effect-peach px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Clear All Categories
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
