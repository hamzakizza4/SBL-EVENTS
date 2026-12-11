import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Testimonial, EventType } from '../types';
import {
  X,
  ArrowLeft,
  Save,
  Star,
  User,
  Building2,
} from 'lucide-react';

interface AdminTestimonialModalProps {
  testimonial?: Testimonial | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Testimonial, 'id' | 'date'>, id?: string) => void;
}

export const AdminTestimonialModal: React.FC<AdminTestimonialModalProps> = ({
  testimonial,
  isOpen,
  onClose,
  onSave,
}) => {
  const isEditing = !!testimonial;

  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('Client');
  const [companyOrEvent, setCompanyOrEvent] = useState('');
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [eventType, setEventType] = useState<EventType>('wedding');
  const [approved, setApproved] = useState(true);
  const [verified, setVerified] = useState(true);
  const [featured, setFeatured] = useState(false);

  useEffect(() => {
    if (testimonial) {
      setAuthor(testimonial.author);
      setRole(testimonial.role || 'Client');
      setCompanyOrEvent(testimonial.companyOrEvent);
      setContent(testimonial.content);
      setRating(testimonial.rating || 5);
      setEventType(testimonial.eventType || 'wedding');
      setApproved(testimonial.approved ?? true);
      setVerified(testimonial.verified ?? true);
      setFeatured(testimonial.featured ?? false);
    } else {
      setAuthor('');
      setRole('Client');
      setCompanyOrEvent('');
      setContent('');
      setRating(5);
      setEventType('wedding');
      setApproved(true);
      setVerified(true);
      setFeatured(false);
    }
  }, [testimonial, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const reviewData: Omit<Testimonial, 'id' | 'date'> = {
      author: author.trim(),
      role: role.trim() || 'Client',
      companyOrEvent: companyOrEvent.trim(),
      content: content.trim(),
      rating,
      eventType,
      approved,
      verified,
      featured,
    };

    onSave(reviewData, testimonial?.id);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#18203B]/45 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative w-full max-w-xl bg-[#F9FBFF] border border-[#5C6CA8]/25 rounded-3xl shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)] text-[#18203B] overflow-hidden my-auto flex flex-col max-h-[92vh]"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#5C6CA8]/14 bg-gradient-to-r from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="btn-effect-magnetic-outline inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer group whitespace-nowrap shrink-0"
                title="Back without saving"
              >
                <ArrowLeft className="w-4 h-4 text-[#4E458E] group-hover:-translate-x-1 transition-transform" />
                <span>Back</span>
              </button>
              <div>
                <h3 className="font-['Syne'] font-bold tracking-[-0.02em] text-base sm:text-lg text-[#18203B]">
                  {isEditing ? 'Edit Client Review' : 'Add Client Review'}
                </h3>
                <p className="text-xs text-[#566085]">
                  {isEditing ? `Modifying review by ${testimonial?.author}` : 'Log feedback received via WhatsApp or phone call'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/80 hover:bg-white border border-[#5C6CA8]/20 text-[#566085] hover:text-[#18203B] transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-[#566085] mb-1.5">
                Client Star Rating (1 to 5 Stars) *
              </label>
              <div className="flex items-center gap-2 p-3 rounded-2xl bg-[#F4F8FE] w-fit">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1.5 rounded-lg hover:scale-125 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating
                          ? 'fill-[#DF8762] text-[#DF8762]'
                          : 'text-[#5C6CA8]/25'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 font-mono tabular-nums font-bold text-[#4E458E] text-sm">
                  {rating} of 5 Stars
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#566085] mb-1.5">
                  Client / Author Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-[#4E458E]" />
                  <input
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                    placeholder="e.g. Dr. Arthur & Grace Mugisha"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#566085] mb-1.5">
                  Role / Title
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                  placeholder="e.g. Groom & Bride / Event Lead"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#566085] mb-1.5">
                  Company or Event Title *
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-3 w-4 h-4 text-[#4E458E]" />
                  <input
                    type="text"
                    required
                    value={companyOrEvent}
                    onChange={(e) => setCompanyOrEvent(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                    placeholder="e.g. Speke Resort Munyonyo Wedding"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#566085] mb-1.5">
                  Event Category
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as EventType)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                >
                  <option value="wedding">Wedding</option>
                  <option value="corporate">Corporate</option>
                  <option value="concert">Concert / Festival</option>
                  <option value="introduction">Introduction / Kwanjula</option>
                  <option value="birthday">Birthday Party</option>
                  <option value="b2b_dry_hire">B2B Sub-Rental</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#566085] mb-1.5">
                Review Feedback / Quote *
              </label>
              <textarea
                required
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full p-3 rounded-xl bg-white border border-[#5C6CA8]/22 text-[#18203B] placeholder:text-[#566085]/60 focus:outline-none focus:border-[#4E458E] transition-colors text-sm leading-relaxed"
                placeholder="Paste or write the client review feedback here..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F4F8FE] cursor-pointer">
                <input
                  type="checkbox"
                  checked={approved}
                  onChange={(e) => setApproved(e.target.checked)}
                  className="w-4 h-4 rounded-md accent-[#4E458E] cursor-pointer"
                />
                <div>
                  <span className="font-bold text-xs text-[#18203B] block">Published on Website</span>
                  <span className="text-[11px] text-[#566085]">Visible to public website visitors</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#EFEAF9]/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 rounded-md accent-[#4E458E] cursor-pointer"
                />
                <div>
                  <span className="font-bold text-xs text-[#18203B] block">Featured Review</span>
                  <span className="text-[11px] text-[#566085]">Highlighted in homepage carousel</span>
                </div>
              </label>
            </div>

            {/* Sticky Action Footer */}
            <div className="pt-4 border-t border-[#5C6CA8]/14 flex items-center justify-between gap-3 sticky bottom-0 bg-[#F9FBFF]/95 backdrop-blur-xs">
              <button
                type="button"
                onClick={onClose}
                className="btn-effect-magnetic-outline px-4 py-2.5 font-semibold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
              >
                Cancel &amp; Back
              </button>

              <button
                type="submit"
                className="btn-effect-shimmer inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm cursor-pointer whitespace-nowrap"
              >
                <Save className="w-4 h-4" />
                <span>{isEditing ? 'Save Review' : 'Add Review'}</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
