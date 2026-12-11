import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Save,
  Sparkles,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Star,
  Video,
  Calendar,
  Tag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAdminContentSync } from '../context/AdminContentSyncContext';
import { SplitConfirmButton } from './SplitConfirmButton';

export const AdminCardEditModal: React.FC = () => {
  const {
    cardEditorItem,
    closeCardEditor,
    showToast,
    setCurrentPage,
    updateTestimonial,
    deleteTestimonial,
    updateEventCategory,
    deleteEventCategory,
    updateCalendarEvent,
    deleteCalendarEvent,
  } = useApp();

  const {
    updateService,
    deleteService,
    updateGalleryItem,
    deleteGalleryItem,
    updateVideoReel,
    deleteVideoReel,
  } = useAdminContentSync();

  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (cardEditorItem && cardEditorItem.data) {
      setFormData({ ...cardEditorItem.data });
    } else {
      setFormData({});
    }
  }, [cardEditorItem]);

  if (!cardEditorItem) return null;

  const { type, data } = cardEditorItem;

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleOpenInAdminConsole = () => {
    closeCardEditor();
    setCurrentPage('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      if (type === 'service') {
        const updates = {
          title: formData.title || data.title,
          category: formData.category || data.category,
          shortDesc: formData.shortDesc ?? data.shortDesc,
          fullDesc: formData.fullDesc ?? data.fullDesc,
          basePrice: Number(formData.basePrice) || data.basePrice,
          image: formData.image || data.image,
          capacity: formData.capacity ?? data.capacity,
          popular: formData.popular ?? data.popular,
          b2bAvailable: formData.b2bAvailable ?? data.b2bAvailable,
        };
        await updateService(data.id, updates);
        showToast('Service Card Updated', `"${updates.title}" changes saved and live synced.`, 'success');
      } else if (type === 'gallery') {
        const updates = {
          title: formData.title || data.title,
          category: formData.category || data.category,
          image: formData.image || data.image,
          location: formData.location || data.location,
          description: formData.description ?? data.description,
        };
        await updateGalleryItem(data.id, updates);
        showToast('Gallery Card Updated', `"${updates.title}" showcase updated live.`, 'success');
      } else if (type === 'reel') {
        const updates = {
          title: formData.title || data.title,
          category: formData.category || data.category,
          thumbnail: formData.thumbnail || data.thumbnail,
          videoUrl: formData.videoUrl || data.videoUrl,
          badge: formData.badge || data.badge,
          viewsCount: formData.viewsCount || data.viewsCount,
          likesCount: formData.likesCount || data.likesCount,
          description: formData.description || data.description,
        };
        await updateVideoReel(data.id, updates);
        showToast('TikTok Reel Updated', `"${updates.title}" reel saved and live synced.`, 'success');
      } else if (type === 'testimonial') {
        const updates = {
          author: formData.author || data.author,
          role: formData.role || data.role,
          eventType: formData.eventType || data.eventType,
          rating: Number(formData.rating) || data.rating,
          content: formData.content || data.content,
          location: formData.location || data.location,
          verified: formData.verified ?? data.verified,
        };
        updateTestimonial(data.id, updates);
        showToast('Testimonial Updated', `Review from "${updates.author}" updated.`, 'success');
      } else if (type === 'category') {
        const updates = {
          name: formData.name || data.name,
          badge: formData.badge ?? data.badge,
          description: formData.description ?? data.description,
          targetScale: formData.targetScale ?? data.targetScale,
          defaultPackageEstimate:
            formData.defaultPackageEstimate !== undefined && formData.defaultPackageEstimate !== ''
              ? Number(formData.defaultPackageEstimate)
              : data.defaultPackageEstimate,
        };
        updateEventCategory(data.id, updates);
        showToast('Category Card Updated', `Category "${updates.name}" saved.`, 'success');
      } else if (type === 'event') {
        const updates = {
          title: formData.title || data.title,
          startDate: formData.startDate || data.startDate,
          endDate: formData.endDate || formData.startDate || data.endDate,
          eventType: formData.eventType || data.eventType,
          location: formData.location || data.location,
          clientName: formData.clientName ?? data.clientName,
          status: formData.status || data.status,
        };
        updateCalendarEvent(data.id, updates);
        showToast('Calendar Event Updated', `Event "${updates.title}" updated on schedule.`, 'success');
      }

      closeCardEditor();
    } catch (err) {
      console.error('[AdminCardEditModal] Save error:', err);
      showToast('Update Failed', 'An error occurred while saving card changes.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsSaving(true);
      const label = formData.title || formData.name || formData.author || data.title || data.name || data.author || 'Item';
      if (type === 'service') {
        await deleteService(data.id);
        showToast('Service Deleted', `"${label}" permanently removed from site and database.`, 'success');
      } else if (type === 'gallery') {
        await deleteGalleryItem(data.id);
        showToast('Gallery Item Deleted', `"${label}" permanently removed from showcase.`, 'success');
      } else if (type === 'reel') {
        await deleteVideoReel(data.id);
        showToast('Video Reel Deleted', `"${label}" permanently removed from showcase.`, 'success');
      } else if (type === 'testimonial') {
        deleteTestimonial(data.id);
        showToast('Review Deleted', `Testimonial by "${label}" permanently deleted.`, 'success');
      } else if (type === 'category') {
        deleteEventCategory(data.id);
        showToast('Category Deleted', `"${label}" permanently removed site-wide.`, 'success');
      } else if (type === 'event') {
        deleteCalendarEvent(data.id);
        showToast('Calendar Event Deleted', `"${label}" permanently removed from schedule.`, 'success');
      }
      closeCardEditor();
    } catch (err) {
      console.error('[AdminCardEditModal] Delete error:', err);
      showToast('Delete Failed', 'Could not delete item. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const getTypeInfo = () => {
    switch (type) {
      case 'service':
        return {
          label: 'Service Card',
          icon: <Layers className="w-4 h-4 text-[#4E458E]" />,
          accent: 'border-[#C3B4EE] text-[#4E458E] bg-[#EFEAF9]',
        };
      case 'gallery':
        return {
          label: 'Gallery Showcase Card',
          icon: <ImageIcon className="w-4 h-4 text-[#2B5C8F]" />,
          accent: 'border-[#9CC8EC] text-[#2B5C8F] bg-[#EBF3FC]',
        };
      case 'reel':
        return {
          label: 'TikTok Video Reel Card',
          icon: <Video className="w-4 h-4 text-[#B55432]" />,
          accent: 'border-[#F7B89B] text-[#B55432] bg-[#FCE4D8]',
        };
      case 'testimonial':
        return {
          label: 'Client Review Card',
          icon: <Star className="w-4 h-4 text-[#B55432] fill-[#F7B89B]" />,
          accent: 'border-[#F7B89B] text-[#B55432] bg-[#FCE4D8]',
        };
      case 'category':
        return {
          label: 'Event Category Card',
          icon: <Tag className="w-4 h-4 text-[#4E458E]" />,
          accent: 'border-[#C3B4EE] text-[#4E458E] bg-[#EFEAF9]',
        };
      case 'event':
        return {
          label: 'Calendar Event Card',
          icon: <Calendar className="w-4 h-4 text-[#2B5C8F]" />,
          accent: 'border-[#9CC8EC] text-[#2B5C8F] bg-[#EBF3FC]',
        };
      default:
        return {
          label: 'Card Item',
          icon: <Sparkles className="w-4 h-4 text-[#4E458E]" />,
          accent: 'border-[#C3B4EE] text-[#4E458E] bg-[#EFEAF9]',
        };
    }
  };

  const typeInfo = getTypeInfo();

  return (
    <AnimatePresence>
      <div
        id="admin-card-edit-modal-root"
        className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-[#18203B]/45 backdrop-blur-xl"
        onClick={closeCardEditor}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          transition={{ type: 'spring', stiffness: 380, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-xl bg-[#F9FBFF] border border-[#5C6CA8]/22 rounded-[28px] shadow-[0_32px_90px_rgba(36,52,102,0.28)] overflow-hidden my-auto text-[#18203B]"
        >
          {/* Header Banner */}
          <div className="p-5 sm:p-6 border-b border-[#5C6CA8]/15 bg-gradient-to-r from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8]/55 text-[#18203B] flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${typeInfo.accent}`}>
                  {typeInfo.icon}
                  <span>{typeInfo.label}</span>
                </span>
                <span className="text-[10px] font-mono text-[#566085] px-2 py-0.5 rounded bg-white border border-[#5C6CA8]/20">
                  ID: {data.id}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em]">
                Quick Edit Card
              </h3>
              <p className="text-xs text-[#566085] mt-0.5">
                Changes persist directly to Cloud Firestore &amp; update across all views instantly.
              </p>
            </div>

            <button
              onClick={closeCardEditor}
              className="btn-effect-magnetic-outline p-2 text-[#566085] hover:text-[#18203B] cursor-pointer"
              title="Close editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-4 max-h-[68vh] overflow-y-auto custom-scrollbar bg-[#F9FBFF]">
            <div>
              <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                {type === 'testimonial' ? 'Client / Author Name' : type === 'category' ? 'Category Name' : 'Card Title'}
              </label>
              <input
                type="text"
                required
                value={type === 'testimonial' ? formData.author || '' : type === 'category' ? formData.name || '' : formData.title || ''}
                onChange={(e) => handleInputChange(type === 'testimonial' ? 'author' : type === 'category' ? 'name' : 'title', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                placeholder="Enter title or name..."
              />
            </div>

            {type === 'service' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Category
                    </label>
                    <input
                      type="text"
                      value={formData.category || ''}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. Mega Tents, Sound & AV"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Base Price (UGX)
                    </label>
                    <input
                      type="number"
                      value={formData.basePrice ?? ''}
                      onChange={(e) => handleInputChange('basePrice', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. 5000000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                    Short Description / Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={formData.shortDesc || ''}
                    onChange={(e) => handleInputChange('shortDesc', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-xs leading-relaxed focus:outline-none transition-colors resize-none"
                    placeholder="Brief highlight displayed on the card..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Capacity / Spec
                    </label>
                    <input
                      type="text"
                      value={formData.capacity || ''}
                      onChange={(e) => handleInputChange('capacity', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-xs font-medium focus:outline-none transition-colors"
                      placeholder="e.g. 500-1,500 Guests"
                    />
                  </div>
                  <div className="flex items-center gap-4 pt-6">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#18203B]">
                      <input
                        type="checkbox"
                        checked={Boolean(formData.b2bAvailable)}
                        onChange={(e) => handleInputChange('b2bAvailable', e.target.checked)}
                        className="rounded border-[#5C6CA8]/30 bg-white accent-[#4E458E]"
                      />
                      <span>B2B Hire Available</span>
                    </label>
                  </div>
                </div>
              </>
            )}

            {type === 'gallery' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Category
                    </label>
                    <input
                      type="text"
                      value={formData.category || ''}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. Corporate, Concert, Wedding"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Location
                    </label>
                    <input
                      type="text"
                      value={formData.location || ''}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. Kololo Airstrip, Kampala"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                    Description / Highlight
                  </label>
                  <textarea
                    rows={2}
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-xs leading-relaxed focus:outline-none transition-colors resize-none"
                    placeholder="Details about this production deployment..."
                  />
                </div>
              </>
            )}

            {type === 'reel' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Badge / Tag
                    </label>
                    <input
                      type="text"
                      value={formData.badge || ''}
                      onChange={(e) => handleInputChange('badge', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. Trending, Live Setup"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Views Count
                    </label>
                    <input
                      type="text"
                      value={formData.viewsCount || ''}
                      onChange={(e) => handleInputChange('viewsCount', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. 142.5K"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                    Video / TikTok URL
                  </label>
                  <input
                    type="url"
                    value={formData.videoUrl || ''}
                    onChange={(e) => handleInputChange('videoUrl', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-xs font-mono focus:outline-none transition-colors"
                    placeholder="https://www.tiktok.com/@sblevents/video/..."
                  />
                </div>
              </>
            )}

            {type === 'testimonial' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Role / Organization
                    </label>
                    <input
                      type="text"
                      value={formData.role || ''}
                      onChange={(e) => handleInputChange('role', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. Bride, Head of Production"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Event Type
                    </label>
                    <input
                      type="text"
                      value={formData.eventType || ''}
                      onChange={(e) => handleInputChange('eventType', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. Luxury Wedding, Concert"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                    Rating (1 to 5 Stars)
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => handleInputChange('rating', star)}
                        className="p-1 rounded-lg hover:bg-[#EFEAF9] transition-colors cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            (Number(formData.rating) || 5) >= star
                              ? 'text-[#E79E7F] fill-[#F7B89B]'
                              : 'text-[#5C6CA8]/25'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-semibold text-[#566085] ml-2">
                      {formData.rating || 5} Stars
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                    Review Content
                  </label>
                  <textarea
                    rows={3}
                    value={formData.content || ''}
                    onChange={(e) => handleInputChange('content', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-xs leading-relaxed focus:outline-none transition-colors resize-none"
                    placeholder="Client feedback text..."
                  />
                </div>
              </>
            )}

            {type === 'category' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Badge Label
                    </label>
                    <input
                      type="text"
                      value={formData.badge || ''}
                      onChange={(e) => handleInputChange('badge', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. Featured, Popular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Starting Estimate (UGX)
                    </label>
                    <input
                      type="number"
                      value={formData.defaultPackageEstimate ?? ''}
                      onChange={(e) => handleInputChange('defaultPackageEstimate', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. 5000000"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                    Target Scale
                  </label>
                  <input
                    type="text"
                    value={formData.targetScale || ''}
                    onChange={(e) => handleInputChange('targetScale', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-xs font-medium focus:outline-none transition-colors"
                    placeholder="e.g. 300 - 1,500 Guests"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                    Category Description
                  </label>
                  <textarea
                    rows={2}
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-xs leading-relaxed focus:outline-none transition-colors resize-none"
                    placeholder="Category description..."
                  />
                </div>
              </>
            )}

            {type === 'event' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={formData.startDate || ''}
                      onChange={(e) => handleInputChange('startDate', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors [color-scheme:light]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={formData.endDate || formData.startDate || ''}
                      onChange={(e) => handleInputChange('endDate', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors [color-scheme:light]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Event Type
                    </label>
                    <input
                      type="text"
                      value={formData.eventType || ''}
                      onChange={(e) => handleInputChange('eventType', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="e.g. wedding, corporate"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                      Client / Organization
                    </label>
                    <input
                      type="text"
                      value={formData.clientName || ''}
                      onChange={(e) => handleInputChange('clientName', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                      placeholder="Client name"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                    Venue / Location
                  </label>
                  <input
                    type="text"
                    value={formData.location || ''}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-sm font-medium focus:outline-none transition-colors"
                    placeholder="e.g. Masaka / Kampala"
                  />
                </div>
              </>
            )}

            {type !== 'testimonial' && type !== 'event' && type !== 'category' && (
              <div>
                <label className="block text-xs font-semibold text-[#566085] uppercase tracking-wider mb-1.5">
                  {type === 'reel' ? 'Thumbnail Image URL' : 'Display Image URL'}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="url"
                    value={type === 'reel' ? formData.thumbnail || '' : formData.image || ''}
                    onChange={(e) => handleInputChange(type === 'reel' ? 'thumbnail' : 'image', e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 focus:border-[#4E458E] text-[#18203B] text-xs font-mono focus:outline-none transition-colors"
                    placeholder="https://... or /assets/event-image.jpg"
                  />
                  {(formData.image || formData.thumbnail) && (
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#5C6CA8]/20 bg-white shrink-0">
                      <img
                        src={type === 'reel' ? formData.thumbnail : formData.image}
                        alt="Preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-[#5C6CA8]/15 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-start gap-3">
                <button
                  type="button"
                  onClick={handleOpenInAdminConsole}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#4E458E] hover:text-[#B55432] py-2 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Full Console</span>
                </button>

                <SplitConfirmButton
                  compact
                  intent="danger"
                  disabled={isSaving}
                  triggerLabel="Delete Item"
                  cancelLabel="Keep"
                  confirmLabel="Delete Permanently"
                  title="Permanently delete this item from website and database"
                  onConfirm={handleDelete}
                />
              </div>

              <div className="w-full sm:w-auto flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={closeCardEditor}
                  className="btn-effect-magnetic-outline flex-1 sm:flex-none px-4 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 sm:flex-none px-5 py-2.5 tactile-pill-btn text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? (
                    <span>Saving...</span>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
