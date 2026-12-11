import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Booking, EventType } from '../types';
import { formatUGX } from '../utils/currencyUtils';
import {
  CreditCard,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  Plus,
  Calendar,
  Check,
  X,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Summary3DPreview } from './Summary3DPreview';

interface AdminPaymentRemindersSectionProps {
  onOpenBookingDetails?: (booking: Booking) => void;
}

export const AdminPaymentRemindersSection: React.FC<AdminPaymentRemindersSectionProps> = () => {
  const {
    bookings,
    updateBookingPayment,
    sendPaymentReminderEmail,
    addBooking,
    showToast,
  } = useApp();

  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'unpaid' | 'deposit_paid' | 'overdue' | 'completed'>('all');

  // Email Reminder Composer Modal State
  const [selectedBookingForEmail, setSelectedBookingForEmail] = useState<Booking | null>(null);
  const [customEmailMessage, setCustomEmailMessage] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Record Payment Modal State
  const [selectedBookingForPayment, setSelectedBookingForPayment] = useState<Booking | null>(null);
  const [paymentAmountInput, setPaymentAmountInput] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'momo' | 'airtel' | 'bank' | 'cash'>('momo');
  const [paymentNote, setPaymentNote] = useState('');

  // Manual Offline Client Debtor Form Modal State
  const [isAddDebtorOpen, setIsAddDebtorOpen] = useState(false);
  const [newDebtorName, setNewDebtorName] = useState('');
  const [newDebtorPhone, setNewDebtorPhone] = useState('');
  const [newDebtorEmail, setNewDebtorEmail] = useState('');
  const [newDebtorEventType, setNewDebtorEventType] = useState<EventType>('wedding');
  const [newDebtorDate, setNewDebtorDate] = useState(new Date().toISOString().split('T')[0]);
  const [newDebtorTotal, setNewDebtorTotal] = useState<number>(10000000);
  const [newDebtorPaid, setNewDebtorPaid] = useState<number>(3000000);
  const [newDebtorDueDate, setNewDebtorDueDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);

  const enrichedBookings = useMemo(() => {
    return bookings.map((b) => {
      const total = b.estimatedTotal || 0;
      const paid =
        b.amountPaid !== undefined
          ? b.amountPaid
          : b.paymentStatus === 'fully_paid'
          ? total
          : b.status === 'confirmed'
          ? Math.round(total * 0.5)
          : 0;
      const balance = b.balanceDue !== undefined ? b.balanceDue : Math.max(0, total - paid);

      let status = b.paymentStatus;
      if (!status) {
        if (balance === 0 && total > 0) status = 'fully_paid';
        else if (paid > 0) status = 'deposit_paid';
        else status = 'unpaid';
      }

      return {
        ...b,
        computedTotal: total,
        computedPaid: paid,
        computedBalance: balance,
        computedStatus: status,
      };
    });
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return enrichedBookings.filter((b) => {
      if (b.status === 'cancelled') return false;

      if (paymentFilter === 'unpaid' && b.computedStatus !== 'unpaid') return false;
      if (paymentFilter === 'deposit_paid' && b.computedStatus !== 'deposit_paid') return false;
      if (paymentFilter === 'overdue' && b.computedStatus !== 'overdue') return false;
      if (paymentFilter === 'completed' && b.computedStatus !== 'fully_paid') return false;
      if (paymentFilter === 'all' && b.computedBalance <= 0) return false;

      if (paymentSearch.trim()) {
        const query = paymentSearch.toLowerCase().trim();
        const matchesName = b.clientName.toLowerCase().includes(query);
        const matchesRef = b.referenceNumber.toLowerCase().includes(query);
        const matchesPhone = b.phone.includes(query);
        const matchesEmail = (b.email || '').toLowerCase().includes(query);
        const matchesType = b.eventType.toLowerCase().includes(query);
        const matchesDate = b.eventDate.includes(query);
        return matchesName || matchesRef || matchesPhone || matchesEmail || matchesType || matchesDate;
      }

      return true;
    });
  }, [enrichedBookings, paymentFilter, paymentSearch]);

  const totalUnfinishedCount = enrichedBookings.filter((b) => b.status !== 'cancelled' && b.computedBalance > 0).length;
  const overdueCount = enrichedBookings.filter((b) => b.status !== 'cancelled' && b.computedStatus === 'overdue').length;
  const depositPaidCount = enrichedBookings.filter((b) => b.status !== 'cancelled' && b.computedStatus === 'deposit_paid').length;
  const totalOutstandingBalance = enrichedBookings
    .filter((b) => b.status !== 'cancelled' && b.computedBalance > 0)
    .reduce((sum, b) => sum + b.computedBalance, 0);

  const handleOpenEmailReminder = (booking: Booking & { computedBalance: number; computedPaid: number; computedTotal: number }) => {
    setSelectedBookingForEmail(booking);
    setEmailSubject(`SBL Events Official Invoice & Payment Reminder - Ref #${booking.referenceNumber}`);
    setCustomEmailMessage(
      `Dear ${booking.clientName},\n\n` +
        `This is a friendly reminder from SBL Events regarding your upcoming event on ${booking.eventDate}.\n\n` +
        `Order Reference: #${booking.referenceNumber}\n` +
        `Agreed Package: ${booking.eventType.toUpperCase()} Setup & Production\n` +
        `Total Cost: UGX ${booking.computedTotal.toLocaleString()}\n` +
        `Amount Paid: UGX ${booking.computedPaid.toLocaleString()}\n` +
        `Remaining Balance Due: UGX ${booking.computedBalance.toLocaleString()}\n\n` +
        `Payment Instructions:\n` +
        `• Stanbic Bank: SBL Events Ltd - A/C 9030018944520\n` +
        `• MTN Mobile Money: 0772 311 908 (SBL Production Admin)\n` +
        `• Airtel Money: 0755 889 012 (SBL Events)\n\n` +
        `Kindly finalize the remaining balance to guarantee seamless rigging and dispatch. Thank you for choosing SBL Events!`
    );
  };

  const handleSendReminderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingForEmail) return;

    sendPaymentReminderEmail(selectedBookingForEmail.id, customEmailMessage);
    setIsSendingEmail(false);
    setSelectedBookingForEmail(null);
  };

  const handleOpenRecordPayment = (booking: Booking & { computedBalance: number; computedPaid: number; computedTotal: number }) => {
    setSelectedBookingForPayment(booking);
    setPaymentAmountInput(booking.computedBalance);
    setPaymentNote(`Payment received via ${paymentMethod.toUpperCase()} on ${new Date().toISOString().split('T')[0]}`);
  };

  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingForPayment) return;

    const currentPaid = selectedBookingForPayment.amountPaid || 0;
    const newPaid = currentPaid + paymentAmountInput;
    const total = selectedBookingForPayment.estimatedTotal || 0;
    const newBalance = Math.max(0, total - newPaid);

    const newStatus = newBalance === 0 ? 'fully_paid' : newPaid > 0 ? 'deposit_paid' : 'unpaid';

    updateBookingPayment(selectedBookingForPayment.id, {
      amountPaid: newPaid,
      balanceDue: newBalance,
      paymentStatus: newStatus,
      notes: `${selectedBookingForPayment.notes || ''}\n[${new Date().toISOString().split('T')[0]}] Received UGX ${paymentAmountInput.toLocaleString()} via ${paymentMethod.toUpperCase()}: ${paymentNote}`.trim(),
    });

    setSelectedBookingForPayment(null);
  };

  const handleAddDebtorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDebtorName || !newDebtorPhone) {
      showToast('Missing Details', 'Please provide client name and phone number.', 'error');
      return;
    }

    const created = addBooking({
      clientName: newDebtorName,
      email: newDebtorEmail || `${newDebtorName.toLowerCase().replace(/\s+/g, '')}@example.com`,
      phone: newDebtorPhone,
      eventType: newDebtorEventType,
      eventDate: newDebtorDate,
      durationDays: 1,
      location: 'Masaka / Kampala Event Grounds',
      venueType: 'outdoor_grass',
      guestCount: 350,
      selectedServices: [],
      addons: [],
      customRequests: `Client ledger record with balance due on ${newDebtorDueDate}.`,
      estimatedTotal: newDebtorTotal,
    });

    if (created) {
      const balance = Math.max(0, newDebtorTotal - newDebtorPaid);
      updateBookingPayment(created.id, {
        amountPaid: newDebtorPaid,
        balanceDue: balance,
        paymentStatus: balance === 0 ? 'fully_paid' : newDebtorPaid > 0 ? 'deposit_paid' : 'unpaid',
        paymentDueDate: newDebtorDueDate,
      });

      setIsAddDebtorOpen(false);
      setNewDebtorName('');
      setNewDebtorPhone('');
      setNewDebtorEmail('');
      showToast('Client Ledger Added', `Added ${newDebtorName} with pending balance of UGX ${balance.toLocaleString()}.`, 'success');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-[0_14px_40px_-18px_rgba(56,72,128,0.16)] relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#C3B4EE]/25 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E458E] mb-1">
            <CreditCard className="w-4 h-4" />
            <span>Client Ledger · Outstanding Balances</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#18203B] font-['Syne'] tracking-[-0.02em]">
            Unfinished Payments &amp; Email Reminder Dispatch
          </h2>
          <p className="text-xs text-[#566085] mt-1 max-w-2xl">
            Track clients with pending invoice balances, send official email reminders with bank or mobile money instructions, and record installments.
          </p>
        </div>

        <button
          onClick={() => setIsAddDebtorOpen(true)}
          className="btn-effect-shimmer relative z-10 px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Client Ledger</span>
        </button>
      </div>

      {/* Mini Stats Bar (Strict 2-col layout) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-xs">
          <span className="text-[11px] text-[#566085] font-semibold block">Clients with Pending Balance</span>
          <span className="text-2xl font-extrabold text-[#4E458E] font-mono tabular-nums mt-1 block">
            {totalUnfinishedCount} Clients
          </span>
          <span className="text-[11px] text-[#566085]">Requires follow-up before dispatch</span>
        </div>

        <div className="p-4 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-xs">
          <span className="text-[11px] text-[#566085] font-semibold block">Total Outstanding Balance</span>
          <span className="text-2xl font-extrabold text-[#18203B] font-mono tabular-nums mt-1 block">
            {formatUGX(totalOutstandingBalance)}
          </span>
          <span className="text-[11px] text-[#2B5C8F]">Pending client remittance</span>
        </div>

        <div className="p-4 rounded-2xl border border-[#E79E7F]/45 bg-[#FCE4D8]/45 text-[#18203B] shadow-xs">
          <span className="text-[11px] text-[#B55432] font-semibold block">Overdue Invoices</span>
          <span className="text-2xl font-extrabold text-[#B55432] font-mono tabular-nums mt-1 block">
            {overdueCount} Overdue
          </span>
          <span className="text-[11px] text-[#566085]">Past scheduled due date</span>
        </div>

        <div className="p-4 rounded-2xl border border-[#5C6CA8]/20 bg-[#EFEAF9]/60 text-[#18203B] shadow-xs">
          <span className="text-[11px] text-[#566085] font-semibold block">Deposit Paid (Balance Due)</span>
          <span className="text-2xl font-extrabold text-[#2B5C8F] font-mono tabular-nums mt-1 block">
            {depositPaidCount} Active
          </span>
          <span className="text-[11px] text-[#566085]">Partial advance received</span>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[#4E458E]" />
          <input
            type="text"
            placeholder="Search client name, phone, email, date, or event type..."
            value={paymentSearch}
            onChange={(e) => setPaymentSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] placeholder:text-[#566085]/60 focus:outline-hidden focus:border-[#4E458E]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'all', label: `Unfinished (${totalUnfinishedCount})` },
            { id: 'deposit_paid', label: `Deposit Paid (${depositPaidCount})` },
            { id: 'unpaid', label: 'Unpaid Invoices' },
            { id: 'overdue', label: `Overdue (${overdueCount})` },
            { id: 'completed', label: 'Fully Cleared' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPaymentFilter(tab.id as any)}
              className={`px-3 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 border cursor-pointer tabular-nums ${
                paymentFilter === tab.id
                  ? 'bg-[#4E458E] text-white border-[#4E458E] shadow-xs'
                  : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/20 hover:text-[#18203B] hover:bg-[#EBF3FC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Outstanding Balances - Mobile Cards & Desktop Table */}
      <div className="rounded-2xl sm:rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] overflow-hidden shadow-xs">
        {/* Mobile Compact Card View (< md) */}
        <div className="block md:hidden divide-y divide-[#5C6CA8]/15">
          {filteredBookings.length === 0 ? (
            <div className="py-8 px-4 text-center text-[#566085]">
              <CheckCircle2 className="w-8 h-8 text-[#2B5C8F] opacity-70 mx-auto mb-2" />
              <p className="text-xs font-semibold">No pending balances matching current filter.</p>
            </div>
          ) : (
            filteredBookings.map((b) => (
              <div key={b.id} className="p-4 space-y-2.5 bg-[#F9FBFF]">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs text-[#18203B] truncate">{b.clientName}</h4>
                    <p className="text-[11px] text-[#566085] font-mono tabular-nums">
                      <span className="text-[#4E458E] font-bold">{b.referenceNumber}</span> · {b.phone}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize border whitespace-nowrap ${
                      b.computedStatus === 'fully_paid'
                        ? 'bg-[#DCEBF9] text-[#2B5C8F] border-[#9CC8EC]'
                        : b.computedStatus === 'deposit_paid'
                        ? 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]'
                        : b.computedStatus === 'overdue'
                        ? 'bg-[#FCE4D8] text-[#B55432] border-[#E79E7F]'
                        : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/20'
                    }`}
                  >
                    {b.computedStatus.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/15 text-[11px]">
                  <div>
                    <span className="text-[#566085] block text-[10px]">Total / Paid</span>
                    <span className="font-mono tabular-nums font-bold text-[#18203B] block">
                      {formatUGX(b.computedTotal)}
                    </span>
                    <span className="font-mono tabular-nums text-[10px] text-[#2B5C8F]">
                      Paid: {formatUGX(b.computedPaid)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#566085] block text-[10px]">Remaining Due</span>
                    <span
                      className={`font-mono tabular-nums font-extrabold text-xs ${
                        b.computedBalance > 0 ? 'text-[#B55432]' : 'text-[#566085]'
                      }`}
                    >
                      {formatUGX(b.computedBalance)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-[#566085] font-mono tabular-nums truncate">
                    {b.eventDate} · {b.eventType.replace('_', ' ')}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleOpenEmailReminder(b)}
                      className="tactile-pill-btn px-3 py-1.5 text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Send className="w-3 h-3" />
                      <span>Reminder</span>
                    </button>
                    <button
                      onClick={() => handleOpenRecordPayment(b)}
                      className="btn-effect-glass-3d px-3 py-1.5 text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <CreditCard className="w-3 h-3 text-[#4E458E]" />
                      <span>Record Paid</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#5C6CA8]/20 bg-[#EBF3FC] text-[#566085] uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4 font-bold">Client &amp; Reference</th>
                <th className="py-3.5 px-4 font-bold">Event &amp; Date</th>
                <th className="py-3.5 px-4 font-bold text-right">Total Cost</th>
                <th className="py-3.5 px-4 font-bold text-right">Amount Paid</th>
                <th className="py-3.5 px-4 font-bold text-right">Balance Due</th>
                <th className="py-3.5 px-4 font-bold">Payment Status</th>
                <th className="py-3.5 px-4 font-bold">Last Reminder</th>
                <th className="py-3.5 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#5C6CA8]/12 text-[#18203B]">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#566085]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <CheckCircle2 className="w-8 h-8 text-[#2B5C8F] opacity-70" />
                      <p className="text-sm font-semibold text-[#18203B]">
                        No pending balances matching current filter.
                      </p>
                      <p className="text-xs text-[#566085]">
                        All registered clients are up to date or no results match your query.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#EBF3FC]/55 transition-colors">
                    <td className="py-4 px-4 space-y-1">
                      <div className="font-bold text-[#18203B]">{b.clientName}</div>
                      <div className="text-[11px] text-[#566085] flex items-center gap-2">
                        <span className="font-mono text-[#4E458E] font-bold">{b.referenceNumber}</span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">{b.phone}</span>
                      </div>
                      <div className="text-[10px] text-[#566085]/80 truncate max-w-[180px]">
                        {b.email || 'No email registered'}
                      </div>
                    </td>

                    <td className="py-4 px-4 space-y-1">
                      <span className="text-[11px] font-semibold capitalize text-[#4E458E]">
                        {b.eventType.replace('_', ' ')}
                      </span>
                      <div className="text-[11px] text-[#566085] font-mono tabular-nums flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#2B5C8F]" />
                        <span>{b.eventDate}</span>
                      </div>
                      <div className="text-[10px] text-[#566085]/80 truncate max-w-[150px]">{b.location}</div>
                    </td>

                    <td className="py-4 px-4 text-right font-mono tabular-nums font-bold text-[#18203B]">
                      {formatUGX(b.computedTotal)}
                    </td>

                    <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold text-[#2B5C8F]">
                      {formatUGX(b.computedPaid)}
                    </td>

                    <td className="py-4 px-4 text-right">
                      <span
                        className={`font-mono tabular-nums font-extrabold text-sm block ${
                          b.computedBalance > 0 ? 'text-[#B55432]' : 'text-[#566085]'
                        }`}
                      >
                        {formatUGX(b.computedBalance)}
                      </span>
                      {b.paymentDueDate && b.computedBalance > 0 && (
                        <span className="text-[10px] text-[#566085] font-mono tabular-nums block mt-0.5">
                          Due: {b.paymentDueDate}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold capitalize border whitespace-nowrap ${
                          b.computedStatus === 'fully_paid'
                            ? 'bg-[#DCEBF9] text-[#2B5C8F] border-[#9CC8EC]'
                            : b.computedStatus === 'deposit_paid'
                            ? 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]'
                            : b.computedStatus === 'overdue'
                            ? 'bg-[#FCE4D8] text-[#B55432] border-[#E79E7F]'
                            : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/20'
                        }`}
                      >
                        {b.computedStatus === 'fully_paid' && <CheckCircle2 className="w-3 h-3" />}
                        {b.computedStatus === 'deposit_paid' && <Clock className="w-3 h-3" />}
                        {(b.computedStatus === 'overdue' || b.computedStatus === 'unpaid') && (
                          <AlertCircle className="w-3 h-3" />
                        )}
                        <span>{b.computedStatus.replace('_', ' ')}</span>
                      </span>
                    </td>

                    <td className="py-4 px-4 text-[11px] text-[#566085]">
                      {b.lastReminderSentAt ? (
                        <div className="space-y-0.5">
                          <span className="text-[#2B5C8F] font-semibold flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            <span>Sent</span>
                          </span>
                          <span className="text-[10px] text-[#566085] font-mono tabular-nums block">
                            {b.lastReminderSentAt}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#566085]/70 italic">Not sent yet</span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEmailReminder(b)}
                          className="tactile-pill-btn px-3 py-1.5 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          title="Send official payment reminder email to client"
                        >
                          <Send className="w-3 h-3" />
                          <span>Email Reminder</span>
                        </button>

                        <button
                          onClick={() => handleOpenRecordPayment(b)}
                          className="btn-effect-glass-3d px-3 py-1.5 font-semibold text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          title="Record payment received"
                        >
                          <CreditCard className="w-3 h-3 text-[#4E458E]" />
                          <span>Record Paid</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: EMAIL REMINDER COMPOSER & 3D SUMMARY PREVIEW */}
      <AnimatePresence>
        {selectedBookingForEmail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl w-full rounded-3xl p-6 sm:p-8 bg-[#F9FBFF] border border-[#5C6CA8]/25 text-[#18203B] shadow-[0_24px_80px_rgba(32,44,92,0.28)] space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between pb-4 border-b border-[#5C6CA8]/15">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E458E] mb-1">
                    <Mail className="w-3.5 h-3.5" />
                    <span>Official Invoice Reminder Dispatch</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                    Send Payment Reminder to {selectedBookingForEmail.clientName}
                  </h3>
                  <p className="text-xs text-[#566085] mt-0.5">
                    Target Email:{' '}
                    <strong className="text-[#18203B]">
                      {selectedBookingForEmail.email ||
                        `${selectedBookingForEmail.clientName.toLowerCase().replace(/\s+/g, '')}@gmail.com`}
                    </strong>
                  </p>
                </div>

                <button
                  onClick={() => setSelectedBookingForEmail(null)}
                  className="p-2 rounded-xl bg-[#EBF3FC] hover:bg-[#DCEBF9] border border-[#5C6CA8]/20 text-[#566085] hover:text-[#18203B] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Outstanding Balance & 3D Summary Preview (2-column split) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                <div className="p-4 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[11px] font-semibold text-[#566085] block">Total Order Value</span>
                    <span className="text-base font-extrabold text-[#18203B] font-mono tabular-nums mt-0.5 block">
                      {formatUGX(selectedBookingForEmail.estimatedTotal || 0)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#2B5C8F] block">Amount Paid</span>
                    <span className="text-base font-extrabold text-[#2B5C8F] font-mono tabular-nums mt-0.5 block">
                      {formatUGX(selectedBookingForEmail.amountPaid || 0)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#5C6CA8]/15">
                    <span className="text-[11px] font-semibold text-[#B55432] block">Remaining Balance Due</span>
                    <span className="text-lg font-extrabold text-[#B55432] font-mono tabular-nums mt-0.5 block">
                      {formatUGX(
                        selectedBookingForEmail.balanceDue ??
                          Math.max(
                            0,
                            (selectedBookingForEmail.estimatedTotal || 0) -
                              (selectedBookingForEmail.amountPaid || 0)
                          )
                      )}
                    </span>
                  </div>
                </div>

                <Summary3DPreview
                  mode={selectedBookingForEmail.eventType}
                  scaleFactor={Math.min(
                    1.15,
                    0.9 + ((selectedBookingForEmail.guestCount || 300) / 1800) * 0.25
                  )}
                  label="Booking Production Model"
                  sublabel={`Ref ${selectedBookingForEmail.referenceNumber}`}
                  heightClass="h-44"
                />
              </div>

              <form onSubmit={handleSendReminderSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#566085] mb-1">
                    Email Subject Line
                  </label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E] font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#566085] mb-1">
                    Email Body &amp; Invoice Remittance Instructions
                  </label>
                  <textarea
                    rows={8}
                    value={customEmailMessage}
                    onChange={(e) => setCustomEmailMessage(e.target.value)}
                    className="w-full p-4 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] font-mono focus:outline-hidden focus:border-[#4E458E] leading-relaxed"
                    required
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <span className="text-[11px] text-[#566085] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2B5C8F]" />
                    <span>Dispatches official PDF summary &amp; updates timestamp</span>
                  </span>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedBookingForEmail(null)}
                      className="btn-effect-magnetic-outline px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSendingEmail}
                      className="tactile-pill-btn px-5 py-2.5 text-xs flex items-center gap-2 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      {isSendingEmail ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Dispatching Email...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Send Email Reminder</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: RECORD PAYMENT RECEIVED */}
      <AnimatePresence>
        {selectedBookingForPayment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full rounded-3xl p-6 bg-[#F9FBFF] border border-[#5C6CA8]/25 text-[#18203B] shadow-[0_24px_80px_rgba(32,44,92,0.28)] space-y-5"
            >
              <div className="flex items-start justify-between pb-3 border-b border-[#5C6CA8]/15">
                <div>
                  <h3 className="text-lg font-extrabold text-[#18203B] font-['Syne']">
                    Record Payment Received
                  </h3>
                  <p className="text-xs text-[#566085]">
                    Client: <strong className="text-[#18203B]">{selectedBookingForPayment.clientName}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setSelectedBookingForPayment(null)}
                  className="p-1.5 rounded-xl bg-[#EBF3FC] hover:bg-[#DCEBF9] text-[#566085] hover:text-[#18203B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleRecordPaymentSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#566085] mb-1">
                    Amount Received (UGX)
                  </label>
                  <input
                    type="number"
                    value={paymentAmountInput}
                    onChange={(e) => setPaymentAmountInput(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-sm font-mono tabular-nums font-bold text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    required
                  />
                  <span className="text-[11px] text-[#4E458E] font-mono tabular-nums block mt-1">
                    Current Balance Due:{' '}
                    {formatUGX(
                      selectedBookingForPayment.balanceDue ||
                        (selectedBookingForPayment.estimatedTotal || 0) -
                          (selectedBookingForPayment.amountPaid || 0)
                    )}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#566085] mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                  >
                    <option value="momo">MTN Mobile Money</option>
                    <option value="airtel">Airtel Money</option>
                    <option value="bank">Stanbic Bank Wire / Deposit</option>
                    <option value="cash">Cash at Masaka / Kampala Office</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#566085] mb-1">
                    Ledger Note / Transaction Ref
                  </label>
                  <input
                    type="text"
                    value={paymentNote}
                    onChange={(e) => setPaymentNote(e.target.value)}
                    placeholder="e.g. MoMo Transaction ID: 2984920482"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedBookingForPayment(null)}
                    className="btn-effect-magnetic-outline px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="tactile-pill-btn px-5 py-2 text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Payment Record</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: ADD OFFLINE DEBTOR / CLIENT RECORD */}
      <AnimatePresence>
        {isAddDebtorOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-lg w-full rounded-3xl p-6 sm:p-8 bg-[#F9FBFF] border border-[#5C6CA8]/25 text-[#18203B] shadow-[0_24px_80px_rgba(32,44,92,0.28)] space-y-5"
            >
              <div className="flex items-start justify-between pb-3 border-b border-[#5C6CA8]/15">
                <div>
                  <h3 className="text-lg font-extrabold text-[#18203B] font-['Syne']">
                    Add Client Payment Ledger
                  </h3>
                  <p className="text-xs text-[#566085]">
                    Log an event order with pending or partial payment
                  </p>
                </div>
                <button
                  onClick={() => setIsAddDebtorOpen(false)}
                  className="p-1.5 rounded-xl bg-[#EBF3FC] hover:bg-[#DCEBF9] text-[#566085] hover:text-[#18203B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddDebtorSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] mb-1">
                      Client Full Name *
                    </label>
                    <input
                      type="text"
                      value={newDebtorName}
                      onChange={(e) => setNewDebtorName(e.target.value)}
                      placeholder="e.g. David & Mary Wedding"
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#566085] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="text"
                      value={newDebtorPhone}
                      onChange={(e) => setNewDebtorPhone(e.target.value)}
                      placeholder="0772..."
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] mb-1">Client Email</label>
                    <input
                      type="email"
                      value={newDebtorEmail}
                      onChange={(e) => setNewDebtorEmail(e.target.value)}
                      placeholder="client@gmail.com"
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#566085] mb-1">Event Type</label>
                    <select
                      value={newDebtorEventType}
                      onChange={(e) => setNewDebtorEventType(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    >
                      <option value="wedding">Wedding / Kwanjula</option>
                      <option value="corporate">Corporate Gala</option>
                      <option value="concert">Concert / Stage</option>
                      <option value="tent_lending_b2b">B2B Hire</option>
                      <option value="private">Private Event</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] mb-1">Event Date</label>
                    <input
                      type="date"
                      value={newDebtorDate}
                      onChange={(e) => setNewDebtorDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] [color-scheme:light] focus:outline-hidden focus:border-[#4E458E]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#566085] mb-1">
                      Payment Due Date
                    </label>
                    <input
                      type="date"
                      value={newDebtorDueDate}
                      onChange={(e) => setNewDebtorDueDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] [color-scheme:light] focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] mb-1">
                      Total Invoice Amount (UGX)
                    </label>
                    <input
                      type="number"
                      value={newDebtorTotal}
                      onChange={(e) => setNewDebtorTotal(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs font-mono tabular-nums font-bold text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#566085] mb-1">
                      Amount Paid So Far (UGX)
                    </label>
                    <input
                      type="number"
                      value={newDebtorPaid}
                      onChange={(e) => setNewDebtorPaid(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs font-mono tabular-nums font-bold text-[#2B5C8F] focus:outline-hidden focus:border-[#4E458E]"
                      required
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 flex items-center justify-between text-xs">
                  <span className="text-[#566085] font-semibold">Remaining Balance Due:</span>
                  <span className="font-mono tabular-nums font-extrabold text-[#B55432]">
                    {formatUGX(Math.max(0, newDebtorTotal - newDebtorPaid))}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddDebtorOpen(false)}
                    className="btn-effect-magnetic-outline px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="tactile-pill-btn px-5 py-2.5 text-xs cursor-pointer whitespace-nowrap"
                  >
                    Add Client Record
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
