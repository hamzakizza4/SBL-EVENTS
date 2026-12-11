import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  CheckCircle2,
  Calendar,
  MapPin,
  Phone,
  Clock,
  Zap,
  ArrowRight,
  Users,
  Sparkles,
  Star,
  MessageSquare,
  Sliders,
  UserCheck,
  History,
} from 'lucide-react';
import { AdminLiveAlert, Booking } from '../types';
import { formatUGX } from '../utils/currencyUtils';

interface AdminToastNotificationProps {
  alerts: AdminLiveAlert[];
  onDismiss: (id: string) => void;
  onClearAll?: () => void;
  onReviewBooking?: (booking: Booking) => void;
  onQuickConfirm?: (bookingId: string) => void;
  onCallClient?: (phone: string, callbackId?: string) => void;
  onApproveReview?: (testimonialId: string) => void;
  onViewCallbacks?: () => void;
  onViewActivityLogs?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const AdminToastNotificationSystem: React.FC<AdminToastNotificationProps> = ({
  alerts,
  onDismiss,
  onReviewBooking,
  onQuickConfirm,
  onCallClient,
  onApproveReview,
  onViewCallbacks,
  onViewActivityLogs,
  onNavigateTab,
}) => {
  if (alerts.length === 0) return null;

  return (
    <div
      id="admin-toast-portal"
      className="fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center gap-2.5 max-w-[440px] w-[94%] sm:w-full pointer-events-none"
    >
      <AnimatePresence>
        {alerts.map((alert) => {
          const category = alert.category || (alert.booking ? 'booking' : 'general');
          const b = alert.booking;
          const cb = alert.callback;
          const test = alert.testimonial;

          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: -40, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -25, scale: 0.95, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="pointer-events-auto w-full rounded-[26px] bg-[#F9FBFF]/95 text-[#18203B] backdrop-blur-2xl border border-[#C3B4EE] shadow-[0_24px_60px_rgba(36,52,102,0.26)] p-3.5 sm:p-4 select-none relative overflow-hidden"
            >
              <div className="w-10 h-1 rounded-full bg-[#5C6CA8]/20 mx-auto -mt-1 mb-2.5" />

              <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-[#5C6CA8]/15">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-[6px] bg-gradient-to-br from-[#273668] to-[#4E458E] flex items-center justify-center shadow-sm shrink-0">
                    <MessageSquare className="w-3 h-3 text-white fill-white" />
                  </div>
                  <span className="text-[11px] font-bold tracking-wider text-[#4E458E] uppercase">
                    DISPATCH
                  </span>
                  <span className="text-[#566085] text-[10px]">•</span>
                  <span className="text-[11px] font-medium text-[#566085]">
                    Admin Dispatch
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#566085] font-mono">
                    {alert.timestamp || 'now'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDismiss(alert.id)}
                    className="p-1 rounded-full text-[#566085] hover:text-[#18203B] hover:bg-[#EBF3FC] transition-colors cursor-pointer"
                    title="Dismiss alert"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-[#F7B89B]" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#B55432]" />
                  </span>

                  {category === 'callback' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FCE4D8] text-[#B55432] border border-[#F7B89B] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      <span>Urgent Callback Request</span>
                    </span>
                  )}
                  {category === 'review' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EFEAF9] text-[#4E458E] border border-[#C3B4EE] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Star className="w-3 h-3 text-[#B55432] fill-[#F7B89B]" />
                      <span>New Client Review</span>
                    </span>
                  )}
                  {category === 'booking' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EBF3FC] text-[#2B5C8F] border border-[#9CC8EC] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      <span>Booking Notification</span>
                    </span>
                  )}
                  {category === 'settings' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EFEAF9] text-[#4E458E] border border-[#C3B4EE] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Sliders className="w-3 h-3" />
                      <span>Settings Modified</span>
                    </span>
                  )}
                  {category === 'login' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E5F6EE] text-[#176443] border border-[#8CD3B0] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <UserCheck className="w-3 h-3" />
                      <span>Staff Authenticated</span>
                    </span>
                  )}

                  <span className="text-[10px] text-[#566085] flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3" />
                    <span>{alert.timestamp}</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onDismiss(alert.id)}
                  className="p-1 rounded-lg text-[#566085] hover:text-[#18203B] hover:bg-[#EBF3FC] transition-colors cursor-pointer"
                  title="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {category === 'booking' && b && (
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm sm:text-base text-[#18203B] flex items-center gap-1.5">
                        <span>{b.clientName}</span>
                      </h4>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-[#566085]">
                        <span className="font-mono font-bold text-[#4E458E] bg-[#EFEAF9] px-1.5 py-0.5 rounded border border-[#C3B4EE] text-[11px]">
                          #{b.referenceNumber}
                        </span>
                        <a
                          href={`tel:${b.phone}`}
                          className="text-[#566085] hover:text-[#18203B] flex items-center gap-1 transition-colors"
                        >
                          <Phone className="w-3 h-3 text-[#2B5C8F]" />
                          <span>{b.phone}</span>
                        </a>
                      </div>
                    </div>

                    {b.estimatedTotal && (
                      <div className="text-right shrink-0">
                        <span className="text-[10px] text-[#566085] block uppercase font-medium">Estimated</span>
                        <span className="font-mono font-bold text-[#4E458E] text-xs sm:text-sm">
                          {formatUGX(b.estimatedTotal)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#EBF3FC]/75 border border-[#9CC8EC] grid grid-cols-2 gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 text-[#566085]">
                      <Calendar className="w-3.5 h-3.5 text-[#2B5C8F] shrink-0" />
                      <span className="truncate text-[#18203B]">{b.eventDate} ({b.durationDays || 1}d)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#566085]">
                      <MapPin className="w-3.5 h-3.5 text-[#B55432] shrink-0" />
                      <span className="truncate text-[#18203B]">{b.location || 'Uganda Venue'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#566085]">
                      <Sparkles className="w-3.5 h-3.5 text-[#4E458E] shrink-0" />
                      <span className="truncate capitalize text-[#18203B]">{b.eventType.replace('_', ' ')}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#566085]">
                      <Users className="w-3.5 h-3.5 text-[#2B5C8F] shrink-0" />
                      <span className="text-[#18203B]">{b.guestCount} Guests</span>
                    </div>
                  </div>

                  {b.customRequests && (
                    <p className="text-[11px] text-[#566085] italic line-clamp-1 bg-white px-2.5 py-1.5 rounded-lg border border-[#5C6CA8]/15">
                      "{b.customRequests}"
                    </p>
                  )}

                  <div className="pt-2 flex items-center gap-2">
                    {onReviewBooking && (
                      <button
                        type="button"
                        onClick={() => {
                          onReviewBooking(b);
                          onDismiss(alert.id);
                        }}
                        className="tactile-pill-btn flex-1 py-2 px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Review in Bookings</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {onQuickConfirm && (
                      <button
                        type="button"
                        onClick={() => {
                          onQuickConfirm(b.id);
                          onDismiss(alert.id);
                        }}
                        className="btn-effect-shimmer py-2 px-3 text-xs flex items-center justify-center gap-1 cursor-pointer"
                        title="Mark status as confirmed instantly"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2B5C8F]" />
                        <span>Confirm</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDismiss(alert.id)}
                      className="btn-effect-magnetic-outline py-2 px-2.5 text-[#566085] hover:text-[#18203B] text-xs cursor-pointer"
                      title="Dismiss"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {category === 'callback' && (
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm sm:text-base text-[#18203B] flex items-center gap-1.5">
                        <span>{cb?.clientName || alert.title || 'Prospective Client'}</span>
                      </h4>
                      <p className="text-xs text-[#566085] mt-0.5">
                        {alert.message || 'Client requested immediate phone callback regarding upcoming event.'}
                      </p>
                    </div>
                  </div>

                  {cb && (
                    <div className="p-2.5 rounded-xl bg-[#FCE4D8]/55 border border-[#F7B89B] space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#566085] font-medium">Direct Phone:</span>
                        <a
                          href={`tel:${cb.phone}`}
                          className="font-bold text-[#B55432] hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{cb.phone}</span>
                        </a>
                      </div>
                      {cb.eventInterest && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#566085] font-medium">Interest:</span>
                          <span className="text-[#18203B] font-semibold">{cb.eventInterest}</span>
                        </div>
                      )}
                      {cb.preferredTime && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#566085] font-medium">Preferred Time:</span>
                          <span className="text-[#18203B] font-mono">{cb.preferredTime}</span>
                        </div>
                      )}
                      {cb.notes && (
                        <p className="text-[#566085] italic pt-1 border-t border-[#F7B89B]/60 line-clamp-2">
                          "{cb.notes}"
                        </p>
                      )}
                    </div>
                  )}

                  <div className="pt-2 flex items-center gap-2">
                    {cb?.phone && (
                      <a
                        href={`tel:${cb.phone}`}
                        onClick={() => {
                          if (onCallClient) onCallClient(cb.phone, cb.id);
                        }}
                        className="btn-effect-peach flex-1 py-2 px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Client Now</span>
                      </a>
                    )}

                    {(onViewCallbacks || onNavigateTab) && (
                      <button
                        type="button"
                        onClick={() => {
                          if (onViewCallbacks) onViewCallbacks();
                          else if (onNavigateTab) onNavigateTab('callbacks');
                          onDismiss(alert.id);
                        }}
                        className="btn-effect-glass-3d py-2 px-3 text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>View Callbacks</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDismiss(alert.id)}
                      className="btn-effect-magnetic-outline py-2 px-2.5 text-[#566085] text-xs cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {category === 'review' && (
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm sm:text-base text-[#18203B]">
                        {test?.author || alert.title || 'Client Review'}
                      </h4>
                      <p className="text-xs text-[#566085] mt-0.5">
                        {test?.companyOrEvent || alert.message}
                      </p>
                    </div>

                    {test && (
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= test.rating
                                ? 'text-[#E79E7F] fill-[#F7B89B]'
                                : 'text-[#5C6CA8]/20'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {test && (
                    <div className="p-2.5 rounded-xl bg-[#EFEAF9]/75 border border-[#C3B4EE] text-[11px] text-[#566085] italic">
                      "{test.content}"
                    </div>
                  )}

                  <div className="pt-2 flex items-center gap-2">
                    {test && onApproveReview && (
                      <button
                        type="button"
                        onClick={() => {
                          onApproveReview(test.id);
                          onDismiss(alert.id);
                        }}
                        className="tactile-pill-btn flex-1 py-2 px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Review</span>
                      </button>
                    )}

                    {onNavigateTab && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigateTab('testimonials');
                          onDismiss(alert.id);
                        }}
                        className="btn-effect-glass-3d py-2 px-3 text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>Reviews Tab</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDismiss(alert.id)}
                      className="btn-effect-magnetic-outline py-2 px-2.5 text-[#566085] text-xs cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {(category === 'settings' || category === 'login' || category === 'general') && (
                <div className="space-y-2">
                  <h4 className="font-bold text-sm sm:text-base text-[#18203B]">
                    {alert.title}
                  </h4>
                  <p className="text-xs text-[#566085] leading-relaxed">
                    {alert.message}
                  </p>

                  <div className="pt-2 flex items-center gap-2">
                    {(onViewActivityLogs || onNavigateTab) && (
                      <button
                        type="button"
                        onClick={() => {
                          if (onViewActivityLogs) onViewActivityLogs();
                          else if (onNavigateTab) onNavigateTab('activity_logs');
                          onDismiss(alert.id);
                        }}
                        className="tactile-pill-btn flex-1 py-2 px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5" />
                        <span>Open Activity Logs</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDismiss(alert.id)}
                      className="btn-effect-magnetic-outline py-2 px-3 text-[#566085] text-xs cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
