import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Mail,
  Copy,
  CheckCheck,
  Calendar,
  MapPin,
  Users,
  Clock,
  Phone,
  ShieldCheck,
  Printer,
  RotateCw,
  Layers,
  ChevronLeft,
} from 'lucide-react';
import { COMPANY_CONTACT_INFO, sblBusinessCardImg } from '../data/mockData';
import { Summary3DPreview } from './Summary3DPreview';

export interface EmailConfirmationData {
  referenceNumber: string;
  clientName: string;
  email?: string;
  phone: string;
  eventType: string;
  eventDate: string;
  location: string;
  durationDays?: number;
  guestCount?: number;
  selectedServices?: string[];
  customRequests?: string;
  createdAt?: string;
}

interface EmailConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingData: EmailConfirmationData | null;
  onResendEmail?: (email: string) => void;
}

export const EmailConfirmationModal: React.FC<EmailConfirmationModalProps> = ({
  isOpen,
  onClose,
  bookingData,
  onResendEmail,
}) => {
  const [copied, setCopied] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [customEmail] = useState('');

  if (!isOpen || !bookingData) return null;

  const targetEmail =
    customEmail ||
    bookingData.email ||
    `${bookingData.clientName.toLowerCase().replace(/\s+/g, '')}@client.com`;
  const formattedDate =
    bookingData.createdAt ||
    new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  const handleCopyRef = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(bookingData.referenceNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleResend = () => {
    setIsResending(true);
    setResendSuccess(false);
    setTimeout(() => {
      setIsResending(false);
      setResendSuccess(true);
      if (onResendEmail) onResendEmail(targetEmail);
      setTimeout(() => setResendSuccess(false), 3500);
    }, 900);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      <div
        id="mock-email-confirmation-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#18203B]/45 backdrop-blur-md overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative max-w-2xl w-full rounded-3xl overflow-hidden border border-[#5C6CA8]/22 bg-[#F9FBFF] text-[#18203B] shadow-[0_32px_90px_rgba(36,52,102,0.28)] my-6 flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-4 sm:p-5 bg-gradient-to-r from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8]/60 border-b border-[#5C6CA8]/15 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={onClose}
                className="btn-effect-magnetic-outline px-3 py-1.5 flex items-center gap-1 text-xs font-medium shrink-0 cursor-pointer"
                title="Back"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#273668] to-[#4E458E] flex items-center justify-center text-white shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm sm:text-base text-[#18203B] truncate font-['Syne'] tracking-[-0.02em]">
                    Booking Confirmation Email
                  </h3>
                  <span className="bg-[#E5F6EE] text-[#176443] border border-[#8CD3B0] text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0">
                    Dispatched
                  </span>
                </div>
                <p className="text-xs text-[#566085] truncate">
                  Sent to <span className="text-[#4E458E] font-medium">{targetEmail}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handlePrint}
                className="btn-effect-glass-3d px-3 py-2 hidden sm:flex items-center gap-1 text-xs cursor-pointer"
                title="Print Confirmation Receipt"
              >
                <Printer className="w-3.5 h-3.5 text-[#4E458E]" />
                <span>Print</span>
              </button>
              <button
                onClick={onClose}
                className="btn-effect-magnetic-outline p-2 text-[#566085] hover:text-[#18203B] cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm bg-[#EBF3FC]/55">
            <div className="p-4 rounded-2xl bg-white border border-[#5C6CA8]/18 space-y-1.5 text-xs text-[#566085]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <strong className="text-[#18203B]">From:</strong> SBL Events Dispatch Operations &lt;{COMPANY_CONTACT_INFO.email}&gt;
                </div>
                <div className="text-[11px]">{formattedDate}</div>
              </div>
              <div>
                <strong className="text-[#18203B]">To:</strong> {bookingData.clientName} &lt;{targetEmail}&gt;
              </div>
              <div>
                <strong className="text-[#18203B]">Subject:</strong> Booking Confirmation: Reference #{bookingData.referenceNumber} - SBL Events Uganda
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#5C6CA8]/18 space-y-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-5 border-b border-[#5C6CA8]/12 text-center sm:text-left">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#EBF3FC] p-0.5 flex items-center justify-center overflow-hidden shrink-0 border border-[#5C6CA8]/20">
                    <img
                      src={sblBusinessCardImg}
                      alt="SBL Events Uganda"
                      className="w-full h-full object-cover rounded-xl"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-base sm:text-lg text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                      SBL EVENTS UGANDA
                    </h4>
                    <p className="text-[11px] text-[#4E458E] font-medium">
                      Lwengo &middot; Masaka &middot; Kampala &middot; Western &middot; Countrywide
                    </p>
                  </div>
                </div>

                <div className="text-center sm:text-right">
                  <span className="text-[10px] text-[#566085] uppercase tracking-[0.14em] block font-semibold">
                    Official Reference Code
                  </span>
                  <div className="inline-flex items-center gap-2 mt-1">
                    <span className="text-base font-mono font-bold text-[#4E458E] bg-[#EFEAF9] px-3 py-1 rounded-xl border border-[#C3B4EE]">
                      {bookingData.referenceNumber}
                    </span>
                    <button
                      onClick={handleCopyRef}
                      className="p-1.5 rounded-lg bg-[#EBF3FC] hover:bg-[#EFEAF9] text-[#4E458E] border border-[#5C6CA8]/20 transition-colors cursor-pointer"
                      title="Copy Reference"
                    >
                      {copied ? <CheckCheck className="w-4 h-4" /> : <Copy className="w-4 h-4 text-[#566085]" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-lg font-bold text-[#18203B] font-['Syne']">
                  Dear {bookingData.clientName},
                </h4>
                <p className="text-xs sm:text-sm text-[#566085] leading-relaxed">
                  Thank you for choosing <strong className="text-[#18203B]">SBL Events Uganda</strong>. We have received your booking request and assigned reference number{' '}
                  <strong className="text-[#4E458E] font-mono">#{bookingData.referenceNumber}</strong>.
                </p>
              </div>

              {/* 3D Setup Preview inside Email Receipt Summary */}
              <Summary3DPreview
                mode={bookingData.eventType}
                scaleFactor={0.85 + (bookingData.guestCount || 300) / 4000}
                heightClass="h-32"
                label="Reservation 3D Summary"
                sublabel={bookingData.referenceNumber}
              />

              <div className="space-y-3">
                <h5 className="text-[11px] font-semibold text-[#4E458E] uppercase tracking-[0.14em] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Reservation &amp; Event Specifications</span>
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-2xl bg-[#EBF3FC]/65 border border-[#5C6CA8]/15 flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-[#2B5C8F] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-[#566085] uppercase block">Event Date</span>
                      <span className="text-xs font-semibold text-[#18203B]">
                        {bookingData.eventDate} ({bookingData.durationDays || 1} day duration)
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#EFEAF9]/65 border border-[#5C6CA8]/15 flex items-start gap-2.5">
                    <Layers className="w-4 h-4 text-[#4E458E] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-[#566085] uppercase block">Event Type</span>
                      <span className="text-xs font-semibold text-[#18203B] capitalize">
                        {bookingData.eventType.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#FCE4D8]/55 border border-[#F7B89B]/60 flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#B55432] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-[#566085] uppercase block">Venue Location</span>
                      <span className="text-xs font-semibold text-[#18203B] truncate max-w-[180px] block">
                        {bookingData.location}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#EBF3FC]/65 border border-[#5C6CA8]/15 flex items-start gap-2.5">
                    <Users className="w-4 h-4 text-[#2B5C8F] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-[#566085] uppercase block">Attendance</span>
                      <span className="text-xs font-semibold text-[#18203B]">
                        {bookingData.guestCount || 300} Guests
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {bookingData.selectedServices && bookingData.selectedServices.length > 0 && (
                <div className="space-y-2.5">
                  <h5 className="text-[11px] font-semibold text-[#4E458E] uppercase tracking-[0.14em] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Requested Equipment &amp; Production Fleet</span>
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {bookingData.selectedServices.map((srv, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-lg bg-[#EBF3FC] border border-[#9CC8EC] text-xs text-[#18203B] font-medium capitalize"
                      >
                        ✓ {srv.replace(/-/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-[#EFEAF9]/65 border border-[#C3B4EE]/60 space-y-2.5">
                <h5 className="text-[11px] font-semibold text-[#4E458E] uppercase tracking-[0.14em] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Next Steps &amp; Dispatch Guarantee</span>
                </h5>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#566085] leading-relaxed">
                  <li><strong className="text-[#18203B]">Date Lock:</strong> Our Lwengo production manager verifies logistics and locks 2-day rigging buffers.</li>
                  <li><strong className="text-[#18203B]">Custom Quote:</strong> Formal quotation tailored to your guest count and power requirements.</li>
                  <li><strong className="text-[#18203B]">Site Visit:</strong> An SBL technician coordinates ground anchors and stage geometry.</li>
                </ol>
              </div>

              <div className="pt-4 border-t border-[#5C6CA8]/12 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#566085]">
                <div>
                  <p className="font-semibold text-[#18203B]">SBL Events Uganda Operations</p>
                  <p className="text-[11px]">Headquarters: Masaka - Mbarara Highway, Lwengo Town</p>
                </div>
                <a
                  href={`tel:${COMPANY_CONTACT_INFO.phone}`}
                  className="text-[#4E458E] hover:text-[#18203B] font-semibold flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{COMPANY_CONTACT_INFO.phone}</span>
                </a>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#5C6CA8]/18 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#566085]">
                <Mail className="w-4 h-4 text-[#4E458E] shrink-0" />
                <span>Didn&apos;t receive this in your inbox? Check spam or resend:</span>
              </div>

              <button
                id="mock-email-resend-btn"
                onClick={handleResend}
                disabled={isResending}
                className="btn-effect-shimmer w-full sm:w-auto px-4 py-2 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                <span>{isResending ? 'Sending...' : resendSuccess ? 'Email Resent!' : 'Resend Confirmation'}</span>
              </button>
            </div>
          </div>

          <div className="p-4 bg-white border-t border-[#5C6CA8]/15 flex items-center justify-between gap-2">
            <button
              onClick={onClose}
              className="btn-effect-magnetic-outline px-4 py-2 font-medium text-xs cursor-pointer flex items-center gap-1.5"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              onClick={onClose}
              className="tactile-pill-btn px-5 py-2 text-xs cursor-pointer"
            >
              Done &amp; Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
