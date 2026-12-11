import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Booking, BookingStatus, EventType } from '../types';
import {
  X,
  ArrowLeft,
  Save,
  User,
  Calendar,
  DollarSign,
  FileText,
  Building2,
  Phone,
  Mail,
  MapPin,
  Users,
  CheckCircle2,
} from 'lucide-react';

interface EditBookingModalProps {
  booking: Booking;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, updates: Partial<Booking>) => void;
  formatUGX: (amount: number) => string;
}

export const EditBookingModal: React.FC<EditBookingModalProps> = ({
  booking,
  isOpen,
  onClose,
  onSave,
  formatUGX,
}) => {
  const [clientName, setClientName] = useState(booking.clientName);
  const [email, setEmail] = useState(booking.email);
  const [phone, setPhone] = useState(booking.phone);
  const [companyName, setCompanyName] = useState(booking.companyName || '');
  const [eventType, setEventType] = useState<EventType>(booking.eventType);
  const [eventDate, setEventDate] = useState(booking.eventDate);
  const [durationDays, setDurationDays] = useState(booking.durationDays || 1);
  const [location, setLocation] = useState(booking.location);
  const [venueType, setVenueType] = useState(booking.venueType || 'outdoor_grass');
  const [guestCount, setGuestCount] = useState(booking.guestCount);

  const [estimatedTotal, setEstimatedTotal] = useState(booking.estimatedTotal || 0);
  const [amountPaid, setAmountPaid] = useState(booking.amountPaid || 0);
  const [paymentStatus, setPaymentStatus] = useState(booking.paymentStatus || 'unpaid');
  const [paymentDueDate, setPaymentDueDate] = useState(booking.paymentDueDate || '');

  const [status, setStatus] = useState<BookingStatus>(booking.status);
  const [customRequests, setCustomRequests] = useState(booking.customRequests || '');
  const [notes, setNotes] = useState(booking.notes || '');

  const [activeTab, setActiveTab] = useState<'details' | 'logistics' | 'financials' | 'notes'>('details');
  const [isSaving, setIsSaving] = useState(false);

  const balanceDue = Math.max(0, estimatedTotal - amountPaid);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const updates: Partial<Booking> = {
      clientName: clientName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      companyName: companyName.trim() || undefined,
      eventType,
      eventDate,
      durationDays: Number(durationDays) || 1,
      location: location.trim(),
      venueType,
      guestCount: Number(guestCount) || 1,
      estimatedTotal: Number(estimatedTotal) || 0,
      amountPaid: Number(amountPaid) || 0,
      balanceDue,
      paymentStatus,
      paymentDueDate: paymentDueDate || undefined,
      status,
      customRequests: customRequests.trim(),
      notes: notes.trim() || undefined,
    };

    onSave(booking.id, updates);
    setIsSaving(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#18203B]/45 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative w-full max-w-3xl bg-[#F9FBFF] border border-[#5C6CA8]/22 rounded-[28px] shadow-[0_32px_90px_rgba(36,52,102,0.28)] text-[#18203B] overflow-hidden my-auto flex flex-col max-h-[92vh]"
        >
          {/* Top Sticky Header */}
          <div className="p-4 sm:p-5 border-b border-[#5C6CA8]/15 bg-gradient-to-r from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8]/60 text-[#18203B] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="btn-effect-magnetic-outline inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium cursor-pointer group"
                title="Back without saving"
              >
                <ArrowLeft className="w-4 h-4 text-[#4E458E] group-hover:-translate-x-1 transition-transform" />
                <span>Back</span>
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base sm:text-lg text-[#18203B] font-['Syne'] tracking-[-0.02em]">Edit Booking</h3>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-white text-[#4E458E] border border-[#C3B4EE]">
                    #{booking.referenceNumber}
                  </span>
                </div>
                <p className="text-xs text-[#566085] truncate max-w-[200px] sm:max-w-md">
                  Modifying details for {booking.clientName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="btn-effect-glass-3d p-2 text-[#566085] hover:text-[#18203B] cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Navigation Tabs */}
          <div className="flex items-center gap-1.5 p-2.5 bg-[#EBF3FC]/70 border-b border-[#5C6CA8]/15 overflow-x-auto no-scrollbar shrink-0">
            {[
              { id: 'details' as const, label: 'Client Contact', icon: User },
              { id: 'logistics' as const, label: 'Event & Venue', icon: Calendar },
              { id: 'financials' as const, label: 'Pricing & Payments', icon: DollarSign },
              { id: 'notes' as const, label: 'Status & Notes', icon: FileText },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer border ${
                    isActive
                      ? 'bg-gradient-to-r from-[#273668] to-[#4E458E] text-white border-[#4E458E] shadow-sm'
                      : 'bg-white text-[#566085] hover:text-[#18203B] border-[#5C6CA8]/18'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-sm bg-[#F9FBFF]">
            {activeTab === 'details' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Client Full Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-[#4E458E]" />
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                        placeholder="e.g. Sarah Namubiru"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-[#2B5C8F]" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                        placeholder="+256 700 000000"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-[#B55432]" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                        placeholder="client@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Company / Organization (Optional)
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 w-4 h-4 text-[#4E458E]" />
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                        placeholder="e.g. Stanbic Bank Uganda"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#EBF3FC]/70 border border-[#9CC8EC] text-[#566085] text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2B5C8F] shrink-0" />
                  <span>These contact details will be used for auto-generating client invoices, receipts, and WhatsApp communications.</span>
                </div>
              </div>
            )}

            {activeTab === 'logistics' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Event Category / Type *
                    </label>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as EventType)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                    >
                      <option value="wedding">Wedding Ceremony &amp; Reception</option>
                      <option value="corporate">Corporate Gala &amp; Conference</option>
                      <option value="concert">Concert, Festival &amp; Public Event</option>
                      <option value="introduction">Traditional Kwanjula / Kuhingira</option>
                      <option value="birthday">Private Birthday / Anniversary</option>
                      <option value="b2b_dry_hire">B2B Wholesale Equipment Sub-Rental</option>
                      <option value="other">Other Bespoke Event</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Event Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm [color-scheme:light]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Duration (Days)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={durationDays}
                      onChange={(e) => setDurationDays(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Estimated Guests
                    </label>
                    <div className="relative">
                      <Users className="absolute left-3 top-3 w-4 h-4 text-[#4E458E]" />
                      <input
                        type="number"
                        min={1}
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Venue Terrain
                    </label>
                    <select
                      value={venueType}
                      onChange={(e) => setVenueType(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                    >
                      <option value="outdoor_grass">Outdoor Grass Lawn</option>
                      <option value="outdoor_concrete">Paved / Tarmac / Concrete</option>
                      <option value="indoor_hall">Indoor Hall / Ballroom</option>
                      <option value="beach">Lake Victoria Beach / Sand</option>
                      <option value="private_compound">Private Residential Compound</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Location &amp; Venue Address *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-[#B55432]" />
                      <input
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                        placeholder="e.g. Speke Resort Munyonyo, Peace Garden, Kampala"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'financials' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Agreed Estimated Total (UGX) *
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 w-4 h-4 text-[#4E458E]" />
                      <input
                        type="number"
                        min={0}
                        step={10000}
                        value={estimatedTotal}
                        onChange={(e) => setEstimatedTotal(Number(e.target.value))}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] font-mono font-bold focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                      />
                    </div>
                    <span className="text-[11px] text-[#566085] mt-1 block">
                      {formatUGX(estimatedTotal)}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Amount Paid So Far (UGX)
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 w-4 h-4 text-[#176443]" />
                      <input
                        type="number"
                        min={0}
                        step={10000}
                        value={amountPaid}
                        onChange={(e) => setAmountPaid(Number(e.target.value))}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] font-mono font-bold focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                      />
                    </div>
                    <span className="text-[11px] text-[#566085] mt-1 block">
                      {formatUGX(amountPaid)}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#EBF3FC] to-[#EFEAF9] border border-[#C3B4EE] text-[#18203B] flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#566085] font-semibold uppercase">Calculated Balance Due:</span>
                    <h4 className="text-lg sm:text-xl font-mono font-bold text-[#4E458E]">
                      {formatUGX(balanceDue)}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-[#566085] font-semibold uppercase">Deposit Status:</span>
                    <p className="text-xs font-bold uppercase mt-0.5 text-[#18203B]">
                      {balanceDue === 0 && estimatedTotal > 0 ? 'Fully Paid' : amountPaid > 0 ? 'Partially Paid' : 'Unpaid'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Payment Status Override
                    </label>
                    <select
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm"
                    >
                      <option value="unpaid">Unpaid (No deposit received yet)</option>
                      <option value="deposit_paid">Deposit Paid (Commitment received)</option>
                      <option value="fully_paid">Fully Paid (Cleared 100%)</option>
                      <option value="overdue">Overdue (Past payment date)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                      Payment Due Date
                    </label>
                    <input
                      type="date"
                      value={paymentDueDate}
                      onChange={(e) => setPaymentDueDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm [color-scheme:light]"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                    Booking Operational Status *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['pending', 'confirmed', 'completed', 'cancelled'] as BookingStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatus(st)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer border ${
                          status === st
                            ? st === 'confirmed'
                              ? 'bg-[#EBF3FC] text-[#2B5C8F] border-[#9CC8EC] shadow-sm scale-[1.02]'
                              : st === 'pending'
                              ? 'bg-[#FCE4D8] text-[#B55432] border-[#F7B89B] shadow-sm scale-[1.02]'
                              : st === 'completed'
                              ? 'bg-[#E5F6EE] text-[#176443] border-[#8CD3B0] shadow-sm scale-[1.02]'
                              : 'bg-[#FDF0EB] text-[#B83B28] border-[#E89B82] shadow-sm scale-[1.02]'
                            : 'bg-white border-[#5C6CA8]/18 text-[#566085] hover:text-[#18203B]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                    Client Special Requests &amp; Requirements
                  </label>
                  <textarea
                    rows={3}
                    value={customRequests}
                    onChange={(e) => setCustomRequests(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm leading-relaxed"
                    placeholder="e.g. VIP stage layout, white carpeting required by 8:00 AM..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#566085] mb-1.5">
                    Internal Dispatch &amp; Warehouse Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-[#18203B] focus:outline-none focus:border-[#4E458E] transition-colors text-sm leading-relaxed"
                    placeholder="e.g. Assigned driver: Moses (Truck UBD 234K). Riggers report on site at 6 AM..."
                  />
                </div>
              </div>
            )}

            {/* Bottom Sticky Action Footer */}
            <div className="pt-4 border-t border-[#5C6CA8]/15 flex items-center justify-between gap-3 sticky bottom-0 bg-[#F9FBFF]/95 backdrop-blur-md">
              <button
                type="button"
                onClick={onClose}
                className="btn-effect-magnetic-outline px-5 py-2.5 font-semibold text-xs sm:text-sm cursor-pointer"
              >
                Cancel &amp; Back
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-6 py-2.5 tactile-pill-btn text-xs sm:text-sm cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Saving Changes...' : 'Save Booking Changes'}</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
