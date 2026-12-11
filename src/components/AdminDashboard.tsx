import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { BookingStatus, EventType, Booking, InventoryItem, AdminUser, AdminRole, ServiceCategory } from '../types';
import { 
  buildAllBookingConflictsMap, 
  BookingConflictDetails
} from '../utils/bookingConflictValidator';
import { BookingConflictAlertModal } from './BookingConflictAlertModal';
import { ConfirmOverlapBookingModal } from './ConfirmOverlapBookingModal';
import { CloudSyncBadge } from './CloudSyncBadge';
import { SplitConfirmButton } from './SplitConfirmButton';
import { Summary3DPreview } from './Summary3DPreview';
import { formatUGX } from '../utils/currencyUtils';
import { downloadBookingsCsv } from '../utils/csvExport';
import { copyTextSafely } from '../utils/browserSafe';
import {
  Lock,
  Unlock,
  LogOut,
  Calendar,
  CheckCircle2,
  Clock,
  TrendingUp,
  Search,
  Plus,
  Trash2,
  Edit3,
  Download,
  Eye,
  EyeOff,
  ShieldCheck,
  RefreshCw,
  Copy,
  Check,
  Star,
  Sparkles,
  Boxes,
  Users,
  Crown,
  Phone,
  Mail,
  UserPlus,
  PhoneCall,
  MessageCircle,
  X,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  Sliders,
  FileText,
  Layers,
  Zap,
  CreditCard,
  CheckSquare,
  Square,
  MinusSquare,
  Send,
  AlertTriangle,
  Bell,
  Database,
  Smartphone,
  Table as TableIcon,
  MoveLeft,
  Camera,
  History,
  KeyRound,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AdminDashboardAnalytics } from './AdminDashboardAnalytics';
import { AdminCallbacksSection } from './AdminCallbacksSection';
import { AdminServicesMediaSection } from './AdminServicesMediaSection';
import { AdminGallerySection } from './AdminGallerySection';
import { AdminCategoriesSection } from './AdminCategoriesSection';
import { AdminPaymentRemindersSection } from './AdminPaymentRemindersSection';
import { AdminMonthlyCalendar } from './AdminMonthlyCalendar';
import { AdminBookingsTableSkeleton, AdminAnalyticsSkeleton, AdminPaymentsSkeleton } from './AdminSkeletonLoader';
import { AdminToastNotificationSystem } from './AdminToastNotificationSystem';
import { AdminActivityLogsSection } from './AdminActivityLogsSection';
import { AdminTikTokSection } from './AdminTikTokSection';
import { SwipeableBookingCard } from './SwipeableBookingCard';
import { DeleteBookingModal } from './DeleteBookingModal';
import { checkAdminLockoutStatus, recordFailedLoginAttempt, resetLoginAttempts } from '../utils/security';

export const AdminDashboard: React.FC = () => {
  const { 
    isAdminLoggedIn, 
    currentAdminUser,
    adminUsers,
    verifyAdminCredentials,
    completeAdminOtpLogin,
    loginAdmin, 
    logoutAdmin, 
    changeAdminPassword,
    addAdminUser,
    updateAdminUser,
    deleteAdminUser,
    toggleAdminUserStatus,
    bookings, 
    updateBookingStatus, 
    deleteBooking,
    bulkDeleteBookings,
    bulkSendPaymentReminders,
    bulkUpdateBookingStatus,
    addBooking,
    calendarEvents, 
    addCalendarEvent, 
    inventory, 
    addInventoryItem,
    updateInventoryQuantity,
    deleteInventoryItem,
    testimonials, 
    addAdminTestimonial,
    approveTestimonial, 
    deleteTestimonial,
    galleryItems,
    eventCategories,
    callbackRequests,
    services,
    bufferDaysBefore,
    bufferDaysAfter,
    showToast,
    triggerMockEmailConfirmation,
    isBookingsLoading,
    fastSync,
    adminBookingAlerts,
    dismissAdminAlert,
    clearAllAdminAlerts,
    activityLogs,
    wipeAllWorkspaceData,
    announcement,
    updateAnnouncement,
    clearAnnouncement,
  } = useApp();

  const [bannerDraft, setBannerDraft] = useState({
    enabled: announcement.enabled,
    badge: announcement.badge || 'SBL LIVE',
    message: announcement.message || '',
    actionText: announcement.actionText || 'Book Event',
    actionType: announcement.actionType || 'booking',
  });

  React.useEffect(() => {
    setBannerDraft({
      enabled: announcement.enabled,
      badge: announcement.badge || 'SBL LIVE',
      message: announcement.message || '',
      actionText: announcement.actionText || 'Book Event',
      actionType: announcement.actionType || 'booking',
    });
  }, [announcement]);

  // Authentication & OTP Fusion State
  const [userIdInput, setUserIdInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginStage, setLoginStage] = useState<'credentials' | 'otp'>('credentials');
  const [verifiedPendingAdmin, setVerifiedPendingAdmin] = useState<AdminUser | null>(null);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpCodeRef = React.useRef<string>('');
  const [otpSessionDisplay, setOtpSessionDisplay] = useState<string>('');
  const [showOtpCode, setShowOtpCode] = useState<boolean>(true);
  const [otpCopied, setOtpCopied] = useState<boolean>(false);
  const [otpExpiresAt, setOtpExpiresAt] = useState<number>(0);
  const [otpSecondsLeft, setOtpSecondsLeft] = useState<number>(0);
  const [resendCooldownLeft, setResendCooldownLeft] = useState<number>(0);
  const [otpAttemptsLeft, setOtpAttemptsLeft] = useState<number>(3);
  const otpInputRefs = React.useRef<(HTMLInputElement | null)[]>([]);

  // Change Password Modal State
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [cpTargetUserId, setCpTargetUserId] = useState('');
  const [cpCurrentPassword, setCpCurrentPassword] = useState('');
  const [cpNewPassword, setCpNewPassword] = useState('');
  const [cpConfirmPassword, setCpConfirmPassword] = useState('');
  const [cpError, setCpError] = useState('');
  
  // Dashboard Navigation Tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'payments' | 'bookings' | 'categories' | 'gallery' | 'services-media' | 'callbacks' | 'employees' | 'calendar' | 'inventory' | 'testimonials' | 'activity_logs' | 'tiktok'>('overview');

  // Bookings Tab Filter/Search & Expandable Rows State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [expandedBookingIds, setExpandedBookingIds] = useState<Set<string>>(new Set());
  const [selectedBookingDetails, setSelectedBookingDetails] = useState<Booking | null>(null);
  const [isManualBookingOpen, setIsManualBookingOpen] = useState(false);

  // Multi-Select & Bulk Operations State
  const [selectedBookingIds, setSelectedBookingIds] = useState<Set<string>>(new Set());
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [isBulkEmailModalOpen, setIsBulkEmailModalOpen] = useState(false);
  const [bulkEmailCustomMessage, setBulkEmailCustomMessage] = useState('');
  const [bulkEmailSubject, setBulkEmailSubject] = useState('Payment Reminder: SBL Event Logistics Invoice & Balance Due');

  // Touch Device View & Swipe-to-Delete State
  const [bookingViewMode, setBookingViewMode] = useState<'cards' | 'table'>('cards');
  const [deleteModalBooking, setDeleteModalBooking] = useState<Booking | null>(null);
  const [isSingleDeleteModalOpen, setIsSingleDeleteModalOpen] = useState(false);

  // Booking Overlap Validation Layer & Conflict Alert Modals
  const [selectedConflictBooking, setSelectedConflictBooking] = useState<Booking | null>(null);
  const [selectedConflictDetails, setSelectedConflictDetails] = useState<BookingConflictDetails | null>(null);
  const [isConflictModalOpen, setIsConflictModalOpen] = useState(false);

  const [pendingConfirmOverlapBooking, setPendingConfirmOverlapBooking] = useState<Booking | null>(null);
  const [pendingConfirmOverlapDetails, setPendingConfirmOverlapDetails] = useState<BookingConflictDetails | null>(null);
  const [isConfirmOverlapModalOpen, setIsConfirmOverlapModalOpen] = useState(false);

  // Compute live conflicts map against confirmed reservations, pending bookings, and calendar events
  const bookingConflicts = useMemo(() => {
    return buildAllBookingConflictsMap(bookings, calendarEvents, bufferDaysBefore, bufferDaysAfter);
  }, [bookings, calendarEvents, bufferDaysBefore, bufferDaysAfter]);

  const activeOverlapConflictsCount = useMemo(() => {
    let count = 0;
    bookingConflicts.forEach((details) => {
      if (details.hasConflict && details.severity === 'critical') {
        count++;
      }
    });
    return count;
  }, [bookingConflicts]);

  const handleInspectConflict = (booking: Booking, conflict: BookingConflictDetails) => {
    setSelectedConflictBooking(booking);
    setSelectedConflictDetails(conflict);
    setIsConflictModalOpen(true);
  };

  const handleRequestStatusChange = (bookingId: string, newStatus: BookingStatus) => {
    if (newStatus === 'confirmed') {
      const conflict = bookingConflicts.get(bookingId);
      if (conflict && conflict.hasConflict && conflict.severity === 'critical') {
        const target = bookings.find((b) => b.id === bookingId);
        if (target) {
          setPendingConfirmOverlapBooking(target);
          setPendingConfirmOverlapDetails(conflict);
          setIsConfirmOverlapModalOpen(true);
          return;
        }
      }
    }
    updateBookingStatus(bookingId, newStatus);
  };

  const handleForceConfirmOverlap = () => {
    if (pendingConfirmOverlapBooking) {
      updateBookingStatus(pendingConfirmOverlapBooking.id, 'confirmed');
      showToast('Booking Confirmed', `Booking #${pendingConfirmOverlapBooking.referenceNumber} has been confirmed with overlap override.`, 'warning');
      setIsConfirmOverlapModalOpen(false);
      setPendingConfirmOverlapBooking(null);
      setPendingConfirmOverlapDetails(null);
    }
  };

  const handleDeleteRequest = (booking: Booking) => {
    setDeleteModalBooking(booking);
    setIsSingleDeleteModalOpen(true);
  };

  const handleConfirmDeleteBooking = (booking: Booking) => {
    deleteBooking(booking.id);
    setIsSingleDeleteModalOpen(false);
    setDeleteModalBooking(null);
  };

  // Quick Booking Alert Popover & Data Refresh State
  const [isAlertsDropdownOpen, setIsAlertsDropdownOpen] = useState(false);
  const [isRefreshingData, setIsRefreshingData] = useState(false);
  const [justSynced, setJustSynced] = useState(false);

  const handleRefreshData = async () => {
    setIsRefreshingData(true);
    await fastSync();
    setIsRefreshingData(false);
    setJustSynced(true);
    setTimeout(() => setJustSynced(false), 2000);
    showToast('⚡ Fast Synced', 'Live bookings and event schedules refreshed with zero lag.', 'success');
  };

  const toggleExpandBooking = (id: string) => {
    setExpandedBookingIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const expandAllBookings = () => {
    setExpandedBookingIds(new Set(filteredBookings.map((b) => b.id)));
  };

  const collapseAllBookings = () => {
    setExpandedBookingIds(new Set());
  };

  // Manual Booking Form State
  const [manualClient, setManualClient] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualType, setManualType] = useState<EventType>('wedding');
  const manualServiceIds = services[0]?.id ? [services[0].id] : [];
  const [manualTotal, setManualTotal] = useState(7500000);

  // New Calendar Event Form State
  const [isAddCalEventOpen, setIsAddCalEventOpen] = useState(false);
  const [calTitle, setCalTitle] = useState('');
  const [calType, setCalType] = useState<EventType>('corporate');
  const [calStartDate, setCalStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [calEndDate, setCalEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [calLocation, setCalLocation] = useState('Kampala Grounds');
  const [calIsPublic, setCalIsPublic] = useState(false);
  const [calDesc, setCalDesc] = useState('');

  // Inventory Edit & Add State
  const [editingInvId, setEditingInvId] = useState<string | null>(null);
  const [invAvailable, setInvAvailable] = useState<number>(0);
  const [invTotal, setInvTotal] = useState<number>(0);
  const [invRate, setInvRate] = useState<number>(0);
  const [isAddInventoryOpen, setIsAddInventoryOpen] = useState(false);
  const [newInvName, setNewInvName] = useState('');
  const [newInvCategory, setNewInvCategory] = useState('Mega Tents');
  const [newInvTotal, setNewInvTotal] = useState(1);
  const [newInvAvailable, setNewInvAvailable] = useState(1);
  const [newInvDailyRate, setNewInvDailyRate] = useState(1500000);
  const [newInvUnit, setNewInvUnit] = useState('Per Unit / Event');
  const [newInvSpecs, setNewInvSpecs] = useState('');
  const [newInvB2bEligible, setNewInvB2bEligible] = useState(true);
  const [newInvImage, setNewInvImage] = useState('');

  // Add New Client Review Modal State
  const [isAddTestimonialOpen, setIsAddTestimonialOpen] = useState(false);
  const [newRevAuthor, setNewRevAuthor] = useState('');
  const [newRevRole, setNewRevRole] = useState('');
  const [newRevEvent, setNewRevEvent] = useState('');
  const [newRevType, setNewRevType] = useState<EventType>('wedding');
  const [newRevRating, setNewRevRating] = useState(5);
  const [newRevContent, setNewRevContent] = useState('');
  const [newRevFeatured, setNewRevFeatured] = useState(true);

  // Employee / Sub-Admin Modal State
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<AdminUser | null>(null);
  const [empUserId, setEmpUserId] = useState('');
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empRole, setEmpRole] = useState<AdminRole>('operations_manager');
  const [empRoleTitle, setEmpRoleTitle] = useState('Operations & Dispatch Lead');
  const [empPerms, setEmpPerms] = useState({
    canManageBookings: true,
    canManageSubAdmins: false,
    canManageCalendar: true,
    canManageInventory: true,
    canManageTestimonials: true,
    canManageFinances: false,
    canManageSettings: false,
  });

  // Operational Metrics Calculations (Focus on Inventory, Reviews, Operations, and Unfinished Balances - No Revenue)
  const totalFleetUnits = inventory.reduce((sum, item) => sum + (item.totalQuantity || 0), 0);
  const availableFleetUnits = inventory.reduce((sum, item) => sum + (item.availableQuantity || 0), 0);
  const deployedFleetUnits = Math.max(0, totalFleetUnits - availableFleetUnits);
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const pendingReviewsCount = testimonials.filter((t) => !t.approved).length;
  const averageRating = testimonials.length > 0 
    ? (testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length).toFixed(1)
    : '5.0';

  // Unfinished payments / pending client balances calculation
  const unpaidBookingsCount = bookings.filter((b) => {
    if (b.status === 'cancelled') return false;
    const paid = b.amountPaid !== undefined ? b.amountPaid : (b.paymentStatus === 'fully_paid' ? b.estimatedTotal : 0);
    const balance = b.balanceDue !== undefined ? b.balanceDue : (b.estimatedTotal - paid);
    return balance > 0 || b.paymentStatus === 'unpaid' || b.paymentStatus === 'deposit_paid' || b.paymentStatus === 'overdue';
  }).length;

  const isMajorAdmin = currentAdminUser?.isMajorAdmin ?? false;

  const generateSixDigitOtp = (): string => {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return String(100000 + (arr[0] % 900000));
  };

  const issueFusionOtp = () => {
    const code = generateSixDigitOtp();
    otpCodeRef.current = code;
    setOtpSessionDisplay(code);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpCopied(false);
    setOtpAttemptsLeft(3);
    const expiresAt = Date.now() + 180_000;
    setOtpExpiresAt(expiresAt);
    setOtpSecondsLeft(180);
    setResendCooldownLeft(30);
    window.setTimeout(() => {
      otpInputRefs.current[0]?.focus();
    }, 80);
  };

  React.useEffect(() => {
    if (isAdminLoggedIn || loginStage !== 'otp') return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000));
      setOtpSecondsLeft(remaining);
      setResendCooldownLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isAdminLoggedIn, loginStage, otpExpiresAt]);

  const handleCancelOtpStage = () => {
    otpCodeRef.current = '';
    setOtpSessionDisplay('');
    setOtpDigits(['', '', '', '', '', '']);
    setVerifiedPendingAdmin(null);
    setLoginStage('credentials');
  };

  const handleOtpDigitChange = (index: number, rawVal: string) => {
    const digitsOnly = rawVal.replace(/\D/g, '');
    if (!digitsOnly) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    if (digitsOnly.length > 1) {
      const pasted = digitsOnly.slice(0, 6).split('');
      setOtpDigits((prev) => {
        const next = [...prev];
        for (let i = 0; i < 6; i++) {
          if (pasted[i] !== undefined) next[i] = pasted[i];
        }
        return next;
      });
      const focusIdx = Math.min(5, digitsOnly.length - 1);
      otpInputRefs.current[focusIdx]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digitsOnly;
      return next;
    });
    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        e.preventDefault();
        setOtpDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
        otpInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault();
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    otpInputRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  const handleVerifyOtpFusion = () => {
    const lockout = checkAdminLockoutStatus();
    if (lockout.isLocked) {
      showToast(
        'Portal Locked',
        `Too many failed attempts detected. Please wait ${lockout.remainingSeconds} seconds before trying again.`,
        'error'
      );
      return;
    }

    if (!verifiedPendingAdmin) {
      handleCancelOtpStage();
      return;
    }

    if (Date.now() > otpExpiresAt || otpSecondsLeft <= 0) {
      showToast('OTP Expired', 'This verification code has expired. Tap Resend OTP for a fresh code.', 'warning');
      return;
    }

    const enteredCode = otpDigits.join('');
    if (enteredCode.length < 6) {
      showToast('Incomplete Code', 'Please enter all 6 digits of your OTP Fusion code.', 'warning');
      return;
    }

    if (enteredCode === otpCodeRef.current) {
      const targetId = verifiedPendingAdmin.id;
      resetLoginAttempts();
      otpCodeRef.current = '';
      setOtpSessionDisplay('');
      setOtpDigits(['', '', '', '', '', '']);
      setPasswordInput('');
      setLoginStage('credentials');
      setVerifiedPendingAdmin(null);
      completeAdminOtpLogin(targetId);
      return;
    }

    const attempt = recordFailedLoginAttempt();
    const nextOtpRemaining = Math.max(0, otpAttemptsLeft - 1);
    setOtpAttemptsLeft(nextOtpRemaining);

    if (attempt.isLocked || nextOtpRemaining === 0) {
      handleCancelOtpStage();
      showToast(
        'OTP Security Lockout',
        attempt.isLocked
          ? 'Multiple invalid attempts recorded. Portal locked for 60 seconds.'
          : 'Maximum OTP attempts exceeded. Please verify your credentials again.',
        'error'
      );
    } else {
      showToast(
        'Invalid OTP Code',
        `Code mismatch. ${nextOtpRemaining} OTP attempt${nextOtpRemaining === 1 ? '' : 's'} remaining.`,
        'error'
      );
      setOtpDigits(['', '', '', '', '', '']);
      otpInputRefs.current[0]?.focus();
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lockout = checkAdminLockoutStatus();
    if (lockout.isLocked) {
      showToast(
        'Portal Locked',
        `Too many failed attempts detected. Please wait ${lockout.remainingSeconds} seconds before trying again.`,
        'error'
      );
      return;
    }

    const check = verifyAdminCredentials(userIdInput, passwordInput);
    if (check.success && check.user) {
      setVerifiedPendingAdmin(check.user);
      setLoginStage('otp');
      issueFusionOtp();
      showToast(
        'Step 1 Verified · OTP Fusion Ready',
        `Enter the 6-digit OTP code to complete login for ${check.user.name}.`,
        'info'
      );
    } else {
      const attempt = recordFailedLoginAttempt();
      if (attempt.isLocked) {
        showToast(
          'Account Security Lockout',
          'Multiple invalid attempts recorded. Portal is temporarily locked for 60 seconds.',
          'error'
        );
      } else {
        const remaining = Math.max(0, attempt.maxAttempts - attempt.attemptsCount);
        showToast(
          'Authentication Failed',
          `${check.message || 'Incorrect User ID or Password.'} ${remaining} attempt(s) remaining before temporary lockout.`,
          'error'
        );
      }
    }
  };

  const handleExportCSV = () => {
    if (bookings.length === 0) {
      showToast('No Bookings to Export', 'There are currently no bookings in state to download.', 'info');
      return;
    }
    const exportedCount = downloadBookingsCsv(bookings);
    showToast('CSV Download Ready', `Downloaded ${exportedCount} bookings as a CSV file.`, 'success');
  };

  // Close modals on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isEmployeeModalOpen) setIsEmployeeModalOpen(false);
        if (isChangePasswordModalOpen) setIsChangePasswordModalOpen(false);
        if (isManualBookingOpen) setIsManualBookingOpen(false);
        if (isAddCalEventOpen) setIsAddCalEventOpen(false);
        if (isAddInventoryOpen) setIsAddInventoryOpen(false);
        if (isAddTestimonialOpen) setIsAddTestimonialOpen(false);
        if (isBulkDeleteModalOpen) setIsBulkDeleteModalOpen(false);
        if (isBulkEmailModalOpen) setIsBulkEmailModalOpen(false);
        if (selectedBookingDetails) setSelectedBookingDetails(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEmployeeModalOpen, isChangePasswordModalOpen, isManualBookingOpen, isAddCalEventOpen, isAddInventoryOpen, isAddTestimonialOpen, isBulkDeleteModalOpen, isBulkEmailModalOpen, selectedBookingDetails]);

  const handleSaveInventory = (item: InventoryItem) => {
    updateInventoryQuantity(item.id, invTotal, invAvailable, invRate);
    setEditingInvId(null);
  };

  const handleAddInventorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvName.trim()) return;
    const total = Math.max(1, Number(newInvTotal) || 1);
    const available = Math.max(0, Math.min(total, Number(newInvAvailable) ?? total));
    addInventoryItem({
      name: newInvName.trim(),
      category: newInvCategory.trim() || 'Equipment',
      totalQuantity: total,
      availableQuantity: available,
      dailyRate: Math.max(0, Number(newInvDailyRate) || 0),
      unit: newInvUnit.trim() || 'Unit',
      specs: newInvSpecs.trim() || 'Production-grade event equipment',
      b2bEligible: newInvB2bEligible,
      image: newInvImage.trim() || undefined,
    });
    setNewInvName('');
    setNewInvSpecs('');
    setNewInvImage('');
    setIsAddInventoryOpen(false);
  };

  const handleAddTestimonialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRevAuthor.trim() || !newRevContent.trim()) return;
    addAdminTestimonial({
      author: newRevAuthor.trim(),
      role: newRevRole.trim() || 'Event Client',
      companyOrEvent: newRevEvent.trim() || 'Verified SBL Production',
      eventType: newRevType,
      rating: newRevRating,
      content: newRevContent.trim(),
      approved: true,
      verified: true,
      featured: newRevFeatured,
    });
    setNewRevAuthor('');
    setNewRevRole('');
    setNewRevEvent('');
    setNewRevContent('');
    setNewRevRating(5);
    setIsAddTestimonialOpen(false);
  };

  const startEditInventory = (item: InventoryItem) => {
    setEditingInvId(item.id);
    setInvAvailable(item.availableQuantity);
    setInvTotal(item.totalQuantity);
    setInvRate(item.dailyRate);
  };

  const handleManualBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualClient || !manualPhone || !manualDate) return;

    addBooking({
      clientName: manualClient,
      email: manualEmail || `${manualClient.toLowerCase().replace(/\s+/g, '')}@example.com`,
      phone: manualPhone,
      eventType: manualType,
      eventDate: manualDate,
      durationDays: 1,
      location: 'Main Hall / Field',
      venueType: 'outdoor_grass',
      guestCount: 300,
      selectedServices: manualServiceIds,
      addons: [],
      customRequests: 'Added manually via Admin portal',
      estimatedTotal: manualTotal,
    });

    setManualClient('');
    setManualPhone('');
    setManualEmail('');
    setIsManualBookingOpen(false);
  };

  const handleAddCalEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!calTitle || !calStartDate) return;

    addCalendarEvent({
      title: calTitle,
      eventType: calType,
      startDate: calStartDate,
      endDate: calEndDate || calStartDate,
      location: calLocation,
      status: 'booked',
      servicesSummary: ['Mega Tents', 'Sound & Stage'],
      isPublic: calIsPublic,
      publicDescription: calDesc,
    });

    setCalTitle('');
    setCalDesc('');
    setIsAddCalEventOpen(false);
  };

  // Change Password Modal Handlers
  const openChangePasswordModal = (targetUserId?: string) => {
    setCpTargetUserId(targetUserId || currentAdminUser?.id || '');
    setCpCurrentPassword('');
    setCpNewPassword('');
    setCpConfirmPassword('');
    setCpError('');
    setIsChangePasswordModalOpen(true);
  };

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCpError('');
    const result = changeAdminPassword(
      cpCurrentPassword,
      cpNewPassword,
      cpConfirmPassword,
      cpTargetUserId || undefined
    );
    if (result.success) {
      setCpCurrentPassword('');
      setCpNewPassword('');
      setCpConfirmPassword('');
      setIsChangePasswordModalOpen(false);
    } else {
      setCpError(result.message);
    }
  };

  // Sub-Admin Employee Form Handlers
  const openNewEmployeeModal = () => {
    const nextNum = 1000 + adminUsers.length + 1;
    setEditingEmployee(null);
    setEmpUserId(`sbl ${nextNum}`);
    setEmpName('');
    setEmpEmail('');
    setEmpPhone('');
    setEmpPassword('');
    setEmpRole('operations_manager');
    setEmpRoleTitle('Operations & Logistics Lead');
    setEmpPerms({
      canManageBookings: true,
      canManageSubAdmins: false,
      canManageCalendar: true,
      canManageInventory: true,
      canManageTestimonials: true,
      canManageFinances: false,
      canManageSettings: false,
    });
    setIsEmployeeModalOpen(true);
  };

  const openEditEmployeeModal = (user: AdminUser) => {
    setEditingEmployee(user);
    setEmpUserId(user.userId);
    setEmpName(user.name);
    setEmpEmail(user.email);
    setEmpPhone(user.phone || '');
    setEmpPassword('');
    setEmpRole(user.role);
    setEmpRoleTitle(user.roleTitle);
    setEmpPerms({ ...user.permissions });
    setIsEmployeeModalOpen(true);
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empUserId.trim() || !empName.trim() || !empEmail.trim()) {
      showToast('Validation Error', 'Please fill in User ID, Name, and Email.', 'warning');
      return;
    }

    const cleanPassword = empPassword.trim();
    if (!editingEmployee && cleanPassword.length < 4) {
      showToast('Validation Error', 'Initial password must be at least 4 characters.', 'warning');
      return;
    }
    if (editingEmployee && cleanPassword.length > 0 && cleanPassword.length < 4) {
      showToast('Validation Error', 'New password must be at least 4 characters.', 'warning');
      return;
    }

    if (editingEmployee) {
      const updates: Partial<AdminUser> = {
        userId: empUserId.trim(),
        name: empName.trim(),
        email: empEmail.trim(),
        phone: empPhone.trim(),
        role: empRole,
        roleTitle: empRoleTitle.trim(),
        permissions: empPerms,
      };
      if (cleanPassword.length > 0) {
        updates.password = cleanPassword;
      }
      updateAdminUser(editingEmployee.id, updates);
    } else {
      addAdminUser({
        userId: empUserId.trim(),
        name: empName.trim(),
        email: empEmail.trim(),
        phone: empPhone.trim(),
        password: cleanPassword,
        role: empRole,
        roleTitle: empRoleTitle.trim(),
        isMajorAdmin: false,
        active: true,
        permissions: empPerms,
      });
    }
    setEmpPassword('');
    setIsEmployeeModalOpen(false);
  };

  // Filter bookings list with enhanced search by client name, date, event type, phone, location (Memoized for peak speed)
  const filteredBookings = React.useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return bookings.filter((b) => {
      let matchesSearch = true;
      if (q) {
        const matchesClient = b.clientName.toLowerCase().includes(q);
        const matchesRef = b.referenceNumber.toLowerCase().includes(q);
        const matchesPhone = b.phone.includes(q);
        const matchesEmail = (b.email || '').toLowerCase().includes(q);
        const matchesLocation = b.location.toLowerCase().includes(q);
        const matchesEventType = (b.eventType || '').toLowerCase().replace(/_/g, ' ').includes(q) || (b.eventType || '').toLowerCase().includes(q);
        const matchesDate = (b.eventDate || '').toLowerCase().includes(q);
        
        // Match month names (e.g. "sep", "september", "oct", "2026-09", etc.)
        let matchesMonth = false;
        if (b.eventDate) {
          const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
          const shortMonths = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
          const parts = b.eventDate.split('-');
          if (parts.length >= 2) {
            const mIndex = parseInt(parts[1], 10) - 1;
            if (mIndex >= 0 && mIndex < 12) {
              matchesMonth = monthNames[mIndex].includes(q) || shortMonths[mIndex].includes(q);
            }
          }
        }

        matchesSearch = matchesClient || matchesRef || matchesPhone || matchesEmail || matchesLocation || matchesEventType || matchesDate || matchesMonth;
      }

      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      const matchesCategory = 
        categoryFilter === 'all' || 
        (b.eventType && (
          b.eventType.toLowerCase() === categoryFilter.toLowerCase() ||
          b.eventType.toLowerCase().replace(/[^a-z0-9_-]/g, '_') === categoryFilter.toLowerCase()
        ));

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [bookings, searchQuery, statusFilter, categoryFilter]);

  // Multi-Select computed helpers & memoized lists
  const selectedBookingsList = React.useMemo(() => {
    return bookings.filter((b) => selectedBookingIds.has(b.id));
  }, [bookings, selectedBookingIds]);

  const selectedUnpaidBookingsList = React.useMemo(() => {
    return selectedBookingsList.filter((b) => {
      const balance = b.balanceDue !== undefined ? b.balanceDue : (b.estimatedTotal || 0) - (b.amountPaid || 0);
      return balance > 0;
    });
  }, [selectedBookingsList]);

  const totalSelectedBalance = React.useMemo(() => {
    return selectedUnpaidBookingsList.reduce((sum, b) => {
      const balance = b.balanceDue !== undefined ? b.balanceDue : (b.estimatedTotal || 0) - (b.amountPaid || 0);
      return sum + balance;
    }, 0);
  }, [selectedUnpaidBookingsList]);

  const isAllFilteredSelected = filteredBookings.length > 0 && selectedBookingIds.size === filteredBookings.length;
  const isIndeterminate = selectedBookingIds.size > 0 && selectedBookingIds.size < filteredBookings.length;

  const handleToggleSelectAll = () => {
    if (isAllFilteredSelected) {
      setSelectedBookingIds(new Set());
    } else {
      setSelectedBookingIds(new Set(filteredBookings.map((b) => b.id)));
    }
  };

  const handleToggleSelectOne = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedBookingIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleDeselectAll = () => {
    setSelectedBookingIds(new Set());
  };

  const handleConfirmBulkDelete = () => {
    const ids = Array.from(selectedBookingIds) as string[];
    bulkDeleteBookings(ids);
    setSelectedBookingIds(new Set());
    setIsBulkDeleteModalOpen(false);
  };

  const handleConfirmBulkSendEmail = () => {
    const ids = Array.from(selectedBookingIds) as string[];
    bulkSendPaymentReminders(ids, bulkEmailCustomMessage);
    setSelectedBookingIds(new Set());
    setIsBulkEmailModalOpen(false);
  };

  const handleBulkStatusChange = (status: BookingStatus) => {
    const ids = Array.from(selectedBookingIds) as string[];
    bulkUpdateBookingStatus(ids, status);
  };

  // ==========================================
  // VIEW: LOGIN GATEWAY
  // ==========================================
  if (!isAdminLoggedIn) {
    const isOtpReady = otpDigits.every((d) => d.length === 1);
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4 pt-28 pb-20 pastel-atmosphere-canvas">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full rounded-3xl p-7 sm:p-9 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-[0_24px_70px_-20px_rgba(56,72,128,0.22)] space-y-6 relative overflow-hidden"
        >
          <div className="absolute -top-20 -right-20 w-56 h-56 bg-[#C3B4EE]/25 rounded-full blur-3xl pointer-events-none" />

          {/* OTP Fusion Stage Stepper */}
          <div className="relative flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/18 text-[11px] font-semibold">
            <div className={`flex items-center gap-1.5 ${loginStage === 'otp' ? 'text-[#2B5C8F]' : 'text-[#4E458E] font-bold'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                loginStage === 'otp' ? 'bg-[#2B5C8F] text-white' : 'bg-[#4E458E] text-white'
              }`}>
                {loginStage === 'otp' ? <Check className="w-3 h-3" /> : '1'}
              </span>
              <span>Credentials</span>
            </div>
            <div className="h-[1px] flex-1 bg-[#5C6CA8]/25" />
            <div className={`flex items-center gap-1.5 ${loginStage === 'otp' ? 'text-[#4E458E] font-bold' : 'text-[#566085]'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                loginStage === 'otp' ? 'bg-[#4E458E] text-white' : 'bg-white border border-[#5C6CA8]/30 text-[#566085]'
              }`}>
                2
              </span>
              <span>OTP Fusion</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {loginStage === 'credentials' ? (
              <motion.div
                key="stage-credentials"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 relative"
              >
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 rounded-2xl bg-[#EFEAF9] border border-[#5C6CA8]/20 flex items-center justify-center mx-auto text-[#4E458E] shadow-xs">
                    <Lock className="w-7 h-7" />
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#18203B] font-['Syne']">
                    Admin Portal Login
                  </h1>
                  <p className="text-xs text-[#566085]">
                    Protected by two-stage credentials + OTP Fusion gate
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#566085] mb-1.5">User ID</label>
                    <input
                      type="text"
                      value={userIdInput}
                      onChange={(e) => setUserIdInput(e.target.value)}
                      placeholder="Enter User ID"
                      className="w-full px-4 py-3 rounded-xl border border-[#5C6CA8]/20 bg-white text-[#18203B] text-sm focus:outline-hidden focus:border-[#4E458E] transition-colors placeholder:text-[#566085]/60 font-medium"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#566085] mb-1.5">Password</label>
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter password"
                      autoComplete="current-password"
                      className="w-full px-4 py-3 rounded-xl border border-[#5C6CA8]/20 bg-white text-[#18203B] text-sm focus:outline-hidden focus:border-[#4E458E] transition-colors placeholder:text-[#566085]/60 font-mono"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="tactile-pill-btn w-full py-3.5 px-4 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify &amp; Continue to OTP Fusion</span>
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="stage-otp"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 14 }}
                transition={{ duration: 0.22 }}
                className="space-y-5 relative"
              >
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 rounded-2xl bg-[#EBF3FC] border border-[#5C6CA8]/25 flex items-center justify-center mx-auto text-[#2B5C8F] shadow-xs">
                    <KeyRound className="w-7 h-7" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-[-0.03em] text-[#18203B] font-['Syne']">
                    OTP Fusion Verification
                  </h2>
                  {verifiedPendingAdmin && (
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFEAF9] border border-[#C3B4EE]/60 text-[11px] font-bold text-[#4E458E]">
                      <span>{verifiedPendingAdmin.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{verifiedPendingAdmin.userId}</span>
                    </div>
                  )}
                </div>

                {/* Live Session OTP Token Dispatch Card */}
                <div className="p-3.5 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#566085]">Live Session Security Token</span>
                    <span className={`font-mono font-bold tabular-nums ${otpSecondsLeft <= 30 ? 'text-[#B55432]' : 'text-[#2B5C8F]'}`}>
                      {Math.floor(otpSecondsLeft / 60)}:{String(otpSecondsLeft % 60).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#5C6CA8]/15">
                    <span className="font-mono text-base font-extrabold tracking-[0.22em] text-[#18203B] tabular-nums">
                      {showOtpCode
                        ? `${otpSessionDisplay.slice(0, 3)} ${otpSessionDisplay.slice(3)}`
                        : '••• •••'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowOtpCode((v) => !v)}
                        className="p-1.5 rounded-lg bg-[#F4F8FE] hover:bg-[#EBF3FC] text-[#566085] hover:text-[#18203B] cursor-pointer"
                        title={showOtpCode ? 'Hide OTP code' : 'Show OTP code'}
                      >
                        {showOtpCode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await copyTextSafely(otpSessionDisplay);
                          if (ok) {
                            setOtpCopied(true);
                            window.setTimeout(() => setOtpCopied(false), 1800);
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#EFEAF9] hover:bg-[#E4DCF7] text-[#4E458E] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        {otpCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{otpCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Split 3 | 3 OTP Digit Grid */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#566085]">
                    <span className="font-semibold">Enter 6-Digit Fusion Code</span>
                    <span className="font-mono tabular-nums">{otpAttemptsLeft} tries left</span>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                    {[0, 1, 2].map((idx) => (
                      <input
                        key={idx}
                        ref={(el) => { otpInputRefs.current[idx] = el; }}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={otpDigits[idx]}
                        onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        onPaste={handleOtpPaste}
                        aria-label={`OTP digit ${idx + 1}`}
                        className="w-10 h-12 sm:w-11 sm:h-13 text-center text-lg font-extrabold font-mono rounded-xl border border-[#5C6CA8]/30 bg-white text-[#18203B] focus:outline-hidden focus:border-[#4E458E] focus:ring-2 focus:ring-[#4E458E]/20 transition-all"
                      />
                    ))}

                    <span className="text-[#5C6CA8] font-black px-0.5 select-none" aria-hidden="true">-</span>

                    {[3, 4, 5].map((idx) => (
                      <input
                        key={idx}
                        ref={(el) => { otpInputRefs.current[idx] = el; }}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={otpDigits[idx]}
                        onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        onPaste={handleOtpPaste}
                        aria-label={`OTP digit ${idx + 1}`}
                        className="w-10 h-12 sm:w-11 sm:h-13 text-center text-lg font-extrabold font-mono rounded-xl border border-[#5C6CA8]/30 bg-white text-[#18203B] focus:outline-hidden focus:border-[#4E458E] focus:ring-2 focus:ring-[#4E458E]/20 transition-all"
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    disabled={resendCooldownLeft > 0}
                    onClick={issueFusionOtp}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#4E458E] hover:text-[#18203B] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>
                      {resendCooldownLeft > 0 ? `Resend OTP (${resendCooldownLeft}s)` : 'Resend OTP Code'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOtpDigits(otpSessionDisplay.split(''))}
                    className="text-[11px] font-bold text-[#2B5C8F] hover:underline cursor-pointer"
                  >
                    Auto-fill Token
                  </button>
                </div>

                {/* Split Confirm Unlock Action Bar */}
                <SplitConfirmButton
                  mode="always-split"
                  intent="confirm"
                  cancelLabel="Back"
                  confirmLabel="Verify & Unlock"
                  disabled={!isOtpReady || otpSecondsLeft <= 0}
                  onCancel={handleCancelOtpStage}
                  onConfirm={handleVerifyOtpFusion}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    );
  }

  // ==========================================
  // VIEW: AUTHENTICATED ADMIN CONSOLE
  // ==========================================
  return (
    <div
      id="admin-dashboard-view"
      className="w-full min-w-0 overflow-x-clip max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-10 text-[#18203B]"
    >
      {/* Top Banner & User Profile Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-[0_18px_50px_-22px_rgba(56,72,128,0.18)] relative overflow-hidden">
        <div className="absolute -top-24 -left-16 w-72 h-40 bg-[#9CC8EC]/25 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 relative">
          <div className="flex items-center gap-2.5 flex-wrap text-xs">
            {isMajorAdmin ? (
              <span className="inline-flex items-center gap-1.5 text-[#4E458E] font-bold">
                <Crown className="w-3.5 h-3.5 text-[#4E458E]" />
                <span>Major Admin (Root Superuser)</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#2B5C8F] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2B5C8F]" />
                <span>Employee Sub-Admin</span>
              </span>
            )}
            <span className="text-[#566085]" aria-hidden="true">·</span>
            <span className="text-xs text-[#566085] font-mono tabular-nums">
              User ID: <span className="text-[#18203B] font-semibold">{currentAdminUser?.userId}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#18203B] font-['Syne']">
            {currentAdminUser?.name}
          </h1>
          <p className="text-xs text-[#566085]">
            Role: <strong className="text-[#18203B]">{currentAdminUser?.roleTitle}</strong> · SBL Live Production Console
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap relative">
          <CloudSyncBadge compact={true} />

          <div className="flex items-center gap-2 bg-[#F4F8FE] px-3 py-2 rounded-full border border-[#5C6CA8]/20">
            <Database className="w-3.5 h-3.5 text-[#2B5C8F]" />
            <span className="text-[#566085] font-mono text-[11px] hidden sm:inline whitespace-nowrap">
              Local Store Active
            </span>
          </div>

          <button
            type="button"
            onClick={handleRefreshData}
            disabled={isRefreshingData}
            className={`btn-effect-glass-3d px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 ${
              justSynced ? 'ring-2 ring-[#4E458E]/30' : ''
            }`}
            title="Fast refresh bookings, ledger payments, and inventory"
          >
            {justSynced ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2B5C8F]" />
                <span>Synced</span>
              </>
            ) : (
              <>
                <Zap className={`w-3.5 h-3.5 text-[#4E458E] ${isRefreshingData ? 'animate-spin' : ''}`} />
                <span>{isRefreshingData ? 'Syncing...' : 'Fast Sync'}</span>
              </>
            )}
          </button>

          {/* Quick Booking Alerts Bell & Notification Center */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsAlertsDropdownOpen(!isAlertsDropdownOpen)}
              className={`btn-effect-glass-3d relative px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                adminBookingAlerts.length > 0 ? 'border-[#E79E7F] text-[#B55432]' : 'text-[#566085]'
              }`}
              title="Quick Booking Notification Alerts"
            >
              <Bell className={`w-4 h-4 ${adminBookingAlerts.length > 0 ? 'text-[#B55432]' : 'text-[#4E458E]'}`} />
              <span className="hidden sm:inline">Alerts</span>
              {adminBookingAlerts.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#B55432] text-white font-bold text-[10px] leading-none font-mono tabular-nums">
                  {adminBookingAlerts.length}
                </span>
              )}
            </button>

            {isAlertsDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-96 rounded-3xl border border-[#5C6CA8]/25 bg-[#F9FBFF] p-4 text-[#18203B] shadow-[0_24px_60px_-15px_rgba(32,44,92,0.28)] z-50 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#5C6CA8]/15">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#4E458E]" />
                    <h3 className="font-bold text-sm text-[#18203B] font-['Syne']">Quick Booking Alerts</h3>
                    <span className="text-[11px] font-mono text-[#4E458E] font-bold tabular-nums">
                      ({adminBookingAlerts.length})
                    </span>
                  </div>
                  {adminBookingAlerts.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllAdminAlerts}
                      className="text-[11px] text-[#566085] hover:text-[#18203B] transition-colors cursor-pointer font-semibold"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {adminBookingAlerts.length === 0 ? (
                  <div className="py-6 text-center text-[#566085] text-xs space-y-1">
                    <p className="font-semibold text-[#18203B]">No pending quick alerts</p>
                    <p className="text-[11px]">New instant booking alerts appear here in real time.</p>
                  </div>
                ) : (
                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1 divide-y divide-[#5C6CA8]/12">
                    {adminBookingAlerts.map((alert) => {
                      const b = alert.booking;
                      return (
                        <div key={alert.id} className="pt-2.5 first:pt-0 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[#18203B] truncate max-w-[170px]">{b.clientName}</span>
                            <span className="text-[10px] text-[#566085] font-mono tabular-nums">{alert.timestamp}</span>
                          </div>
                          <div className="text-[11px] text-[#566085] flex items-center justify-between">
                            <span className="capitalize">{b.eventType.replace('_', ' ')} · {b.eventDate}</span>
                            <span className="font-mono text-[#4E458E] font-bold tabular-nums">
                              {b.estimatedTotal ? formatUGX(b.estimatedTotal) : 'Standard'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTab('bookings');
                                setExpandedBookingIds((prev) => new Set([...prev, b.id]));
                                setSearchQuery(b.referenceNumber);
                                dismissAdminAlert(alert.id);
                                setIsAlertsDropdownOpen(false);
                              }}
                              className="tactile-pill-btn text-[11px] px-2.5 py-1 font-bold cursor-pointer"
                            >
                              Review
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updateBookingStatus(b.id, 'confirmed');
                                dismissAdminAlert(alert.id);
                              }}
                              className="btn-effect-magnetic-outline text-[11px] px-2.5 py-1 font-semibold cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => dismissAdminAlert(alert.id)}
                              className="text-[11px] px-2 py-1 text-[#566085] hover:text-[#18203B] cursor-pointer ml-auto"
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveTab('activity_logs')}
            className={`btn-effect-glass-3d px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'activity_logs' ? 'border-[#4E458E] text-[#4E458E]' : ''
            }`}
            title="View Live Activity Logs & Audit Trail"
          >
            <History className="w-4 h-4 text-[#4E458E]" />
            <span className="hidden sm:inline">Activity Logs</span>
            {activityLogs.length > 0 && (
              <span className="text-[10px] font-bold font-mono tabular-nums text-[#2B5C8F]">
                ({activityLogs.length})
              </span>
            )}
          </button>

          {isMajorAdmin && (
            <button
              onClick={openNewEmployeeModal}
              className="btn-effect-magnetic-outline px-4 py-2 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4 text-[#4E458E]" />
              <span>Add Sub-Admin</span>
            </button>
          )}

          <button
            id="admin-header-download-csv-btn"
            type="button"
            onClick={handleExportCSV}
            className="btn-effect-shimmer px-4 py-2 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            title="Download all bookings as a CSV file"
          >
            <Download className="w-4 h-4" />
            <span>Download Bookings CSV</span>
          </button>

          <button
            onClick={() => setIsManualBookingOpen(true)}
            className="tactile-pill-btn px-4 py-2 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Booking</span>
          </button>

          <button
            id="admin-change-password-btn"
            type="button"
            onClick={() => openChangePasswordModal()}
            className="btn-effect-peach px-4 py-2 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            title="Change your admin login password"
          >
            <KeyRound className="w-4 h-4" />
            <span>Change Password</span>
          </button>

          <button
            onClick={logoutAdmin}
            className="btn-effect-magnetic-outline px-4 py-2 text-[#566085] hover:text-[#18203B] font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Live Admin Quick Booking Toast Notification Stack */}
      <AdminToastNotificationSystem
        alerts={adminBookingAlerts}
        onDismiss={dismissAdminAlert}
        onClearAll={clearAllAdminAlerts}
        onReviewBooking={(b) => {
          setActiveTab('bookings');
          setExpandedBookingIds((prev) => new Set([...prev, b.id]));
          setSearchQuery(b.referenceNumber);
          showToast('Navigated to Booking', `Inspecting #${b.referenceNumber} in Bookings table.`, 'info');
        }}
        onQuickConfirm={(bookingId) => {
          updateBookingStatus(bookingId, 'confirmed');
          showToast('Booking Confirmed', 'Booking status updated to confirmed.', 'success');
        }}
        onCallClient={(phone) => {
          window.location.href = `tel:${phone}`;
          showToast('Calling Client', `Dialing ${phone}...`, 'info');
        }}
        onApproveReview={(reviewId) => {
          approveTestimonial(reviewId);
          showToast('Review Approved', 'Review approved and published to public site.', 'success');
        }}
        onViewCallbacks={() => {
          setActiveTab('callbacks');
        }}
        onViewActivityLogs={() => {
          setActiveTab('activity_logs');
        }}
      />

      {/* KPI METRICS OVERVIEW STRIP (Strict 2-col grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* KPI 1: Fleet Inventory Stock */}
        <div
          onClick={() => setActiveTab('inventory')}
          className="p-5 sm:p-6 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] hover:border-[#4E458E]/40 text-[#18203B] space-y-1.5 cursor-pointer transition-all shadow-xs"
        >
          <div className="flex items-center justify-between text-[#566085]">
            <span className="text-xs font-semibold">Fleet Inventory Stock</span>
            <Boxes className="w-4 h-4 text-[#2B5C8F]" />
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#18203B] tracking-[-0.03em] font-['Syne'] block tabular-nums">
            {totalFleetUnits} Units
          </span>
          <span className="text-[11px] text-[#566085] font-medium block tabular-nums">
            {availableFleetUnits} Available · {deployedFleetUnits} In Field
          </span>
        </div>

        {/* KPI 2: Live Customer Reviews */}
        <div
          onClick={() => setActiveTab('testimonials')}
          className="p-5 sm:p-6 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] hover:border-[#4E458E]/40 text-[#18203B] space-y-1.5 cursor-pointer transition-all shadow-xs"
        >
          <div className="flex items-center justify-between text-[#566085]">
            <span className="text-xs font-semibold">Customer Satisfaction</span>
            <Star className="w-4 h-4 text-[#B55432] fill-[#F7B89B]" />
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#4E458E] tracking-[-0.03em] font-['Syne'] block tabular-nums">
            {averageRating} ★
          </span>
          <span className="text-[11px] text-[#566085] font-medium block tabular-nums">
            {testimonials.length} Reviews ({pendingReviewsCount} Pending)
          </span>
        </div>

        {/* KPI 3: Confirmed Events Production */}
        <div
          onClick={() => setActiveTab('bookings')}
          className="p-5 sm:p-6 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] hover:border-[#4E458E]/40 text-[#18203B] space-y-1.5 cursor-pointer transition-all shadow-xs"
        >
          <div className="flex items-center justify-between text-[#566085]">
            <span className="text-xs font-semibold">Confirmed Events</span>
            <CheckCircle2 className="w-4 h-4 text-[#2B5C8F]" />
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#2B5C8F] tracking-[-0.03em] font-['Syne'] block tabular-nums">
            {confirmedCount} Schedules
          </span>
          <span className="text-[11px] text-[#566085] font-medium block tabular-nums">
            {pendingCount} Inquiries · {bookings.filter((b) => b.status === 'completed').length} Completed
          </span>
        </div>

        {/* KPI 4: Unfinished Payments & Client Balances */}
        <div
          onClick={() => setActiveTab('payments')}
          className="p-5 sm:p-6 rounded-2xl border border-[#E79E7F]/45 bg-[#FCE4D8]/45 hover:border-[#B55432]/50 text-[#18203B] space-y-1.5 cursor-pointer transition-all shadow-xs"
        >
          <div className="flex items-center justify-between text-[#B55432]">
            <span className="text-xs font-semibold">Unfinished Payments</span>
            <CreditCard className="w-4 h-4 text-[#B55432]" />
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#B55432] tracking-[-0.03em] font-['Syne'] block tabular-nums">
            {unpaidBookingsCount} Clients
          </span>
          <span className="text-[11px] text-[#566085] font-medium block">
            Pending email reminders &amp; ledger
          </span>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {[
          { id: 'overview', label: 'Dashboard Overview', icon: <TrendingUp className="w-4 h-4" /> },
          { id: 'payments', label: `Unfinished Payments (${unpaidBookingsCount})`, icon: <CreditCard className="w-4 h-4" /> },
          { id: 'bookings', label: `Bookings (${bookings.length})`, icon: <Calendar className="w-4 h-4" /> },
          { id: 'categories', label: `Event Categories (${eventCategories.length})`, icon: <Layers className="w-4 h-4" /> },
          { id: 'gallery', label: `Events Done (${galleryItems.length})`, icon: <Camera className="w-4 h-4" /> },
          { id: 'inventory', label: `Fleet Inventory (${totalFleetUnits})`, icon: <Boxes className="w-4 h-4" /> },
          { id: 'services-media', label: `Services & Media (${services.length})`, icon: <Layers className="w-4 h-4" /> },
          {
            id: 'callbacks',
            label: `Callbacks (${callbackRequests?.filter((c) => c.status === 'pending').length || 0} new)`,
            icon: <PhoneCall className="w-4 h-4" />,
          },
          { id: 'employees', label: `Sub-Admins & Staff (${adminUsers.length})`, icon: <Users className="w-4 h-4" /> },
          { id: 'calendar', label: 'Availability Calendar', icon: <Clock className="w-4 h-4" /> },
          { id: 'testimonials', label: `Reviews (${pendingReviewsCount} new)`, icon: <Star className="w-4 h-4" /> },
          {
            id: 'activity_logs',
            label: `Activity Logs (${activityLogs.length})`,
            icon: <History className="w-4 h-4" />,
          },
          {
            id: 'tiktok',
            label: 'TikTok Live Hub',
            icon: <Sparkles className="w-4 h-4" />,
          },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 border cursor-pointer tabular-nums ${
                isActive
                  ? 'bg-[#4E458E] text-white border-[#4E458E] shadow-xs'
                  : 'bg-[#F9FBFF] text-[#566085] border-[#5C6CA8]/20 hover:text-[#18203B] hover:bg-[#EBF3FC]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* TAB: EVENT CATEGORIES & CATALOG MANAGEMENT (Admin Hub) */}
      {/* ========================================================= */}
      {activeTab === 'categories' && (
        <AdminCategoriesSection 
          onSelectCategoryFilter={(slug) => {
            setCategoryFilter(slug);
            setActiveTab('bookings');
          }} 
        />
      )}

      {/* ========================================================= */}
      {/* TAB: EVENTS DONE & GALLERY SHOWCASE (Admin Hub) */}
      {/* ========================================================= */}
      {activeTab === 'gallery' && (
        <AdminGallerySection />
      )}

      {/* ========================================================= */}
      {/* TAB: SERVICES, PICTURES & VIDEOS MEDIA MANAGER (Admin Hub) */}
      {/* ========================================================= */}
      {activeTab === 'services-media' && (
        <AdminServicesMediaSection />
      )}

      {/* ========================================================= */}
      {/* TAB: CALLBACK REQUESTS DISPATCH (Admin Portal) */}
      {/* ========================================================= */}
      {activeTab === 'callbacks' && (
        <AdminCallbacksSection />
      )}

      {/* ========================================================= */}
      {/* TAB 1: SUB-ADMINS & EMPLOYEES MANAGEMENT (Major Admin Hub) */}
      {/* ========================================================= */}
      {activeTab === 'employees' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-xs">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[#4E458E] text-xs font-semibold mb-1.5">
                <Crown className="w-3.5 h-3.5 text-[#4E458E]" />
                <span>Multi-User Sub-Admin Architecture</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#18203B] font-['Syne'] tracking-[-0.03em]">
                Sub-Admin Staff &amp; Employee Management
              </h2>
              <p className="text-xs text-[#566085] mt-1 max-w-2xl">
                Manage sub-admin staff accounts, assign departmental roles, and configure system permissions.
              </p>
            </div>

            {isMajorAdmin ? (
              <button
                onClick={openNewEmployeeModal}
                className="btn-effect-shimmer px-5 py-3 font-extrabold text-xs flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create New Sub-Admin</span>
              </button>
            ) : (
              <div className="text-xs text-[#566085] bg-[#F4F8FE] p-3 rounded-xl border border-[#5C6CA8]/20">
                Staff view mode (Contact Major Admin for permissions)
              </div>
            )}
          </div>

          {/* Employee Cards Grid (Strict 2-col layout) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {adminUsers.map((user) => (
              <div
                key={user.id}
                className={`p-6 rounded-2xl border flex flex-col justify-between space-y-4 transition-all shadow-xs ${
                  user.isMajorAdmin
                    ? 'bg-[#EFEAF9]/75 border-[#4E458E]/35 text-[#18203B]'
                    : user.active
                    ? 'bg-[#F9FBFF] border-[#5C6CA8]/20 text-[#18203B]'
                    : 'bg-[#F4F8FE] border-[#5C6CA8]/15 text-[#566085] opacity-80'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-[#4E458E]">{user.userId}</span>

                    <div className="flex items-center gap-1.5">
                      {user.isMajorAdmin ? (
                        <span className="text-[11px] font-bold text-[#4E458E]">Root Admin</span>
                      ) : user.active ? (
                        <span className="text-[11px] font-semibold text-[#2B5C8F]">Active</span>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#B55432]">Suspended</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-[#18203B] flex items-center gap-1.5 font-['Syne']">
                      {user.name}
                      {user.isMajorAdmin && <Crown className="w-4 h-4 text-[#4E458E]" />}
                    </h3>
                    <p className="text-xs text-[#2B5C8F] font-medium">{user.roleTitle}</p>
                  </div>

                  <div className="space-y-1 text-xs text-[#566085] pt-2 border-t border-[#5C6CA8]/15">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#4E458E]" />
                      <span className="truncate text-[#18203B]">{user.email}</span>
                    </div>
                    {user.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#4E458E]" />
                        <span className="font-mono tabular-nums">{user.phone}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <span className="text-[11px] font-semibold text-[#566085] block mb-1">
                      Granted Permissions
                    </span>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#18203B]">
                      {[
                        user.permissions.canManageBookings && 'Bookings',
                        user.permissions.canManageCalendar && 'Calendar',
                        user.permissions.canManageInventory && 'Inventory',
                        user.permissions.canManageTestimonials && 'Reviews',
                        user.permissions.canManageSubAdmins && 'Sub-Admins',
                      ]
                        .filter(Boolean)
                        .map((perm, idx, arr) => (
                          <React.Fragment key={String(perm)}>
                            <span className={perm === 'Sub-Admins' ? 'text-[#4E458E] font-semibold' : ''}>
                              {perm}
                            </span>
                            {idx < arr.length - 1 && (
                              <span className="text-[#566085]" aria-hidden="true">·</span>
                            )}
                          </React.Fragment>
                        ))}
                    </div>
                  </div>
                </div>

                {isMajorAdmin && (
                  <div className="pt-3 border-t border-[#5C6CA8]/15 flex items-center justify-between gap-2">
                    <button
                      onClick={() => openEditEmployeeModal(user)}
                      className="btn-effect-magnetic-outline px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#4E458E]" />
                      <span>Edit</span>
                    </button>

                    {!user.isMajorAdmin && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleAdminUserStatus(user.id)}
                          className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            user.active
                              ? 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/20 hover:text-[#18203B]'
                              : 'bg-[#4E458E] text-white border-[#4E458E]'
                          }`}
                        >
                          {user.active ? 'Suspend' : 'Activate'}
                        </button>

                        <SplitConfirmButton
                          compact
                          intent="danger"
                          triggerLabel="Remove"
                          cancelLabel="Keep"
                          confirmLabel="Confirm"
                          title="Remove this staff member account"
                          onConfirm={() => deleteAdminUser(user.id)}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: UNFINISHED CLIENT PAYMENTS & EMAIL REMINDERS */}
      {/* ========================================================= */}
      {activeTab === 'payments' && (
        isBookingsLoading ? <AdminPaymentsSkeleton /> : <AdminPaymentRemindersSection />
      )}

      {/* ========================================================= */}
      {/* TAB 2: OVERVIEW SUMMARY, FLEET & 3D OPERATIONS */}
      {/* ========================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Universal Event Quick Search Bar */}
          <div className="p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#18203B] tracking-[-0.03em] flex items-center gap-2 font-['Syne']">
                  <Search className="w-5 h-5 text-[#4E458E]" />
                  <span>Search All Events &amp; Client Bookings</span>
                </h2>
                <p className="text-xs text-[#566085]">
                  Filter schedule and orders instantly by client name, date (e.g. 2026-09, Sep), or event type
                </p>
              </div>

              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="btn-effect-magnetic-outline px-3 py-1 text-[#4E458E] text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear Search</span>
                </button>
              )}
            </div>

            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-[#566085]" />
                <input
                  type="text"
                  placeholder="Filter events by client name, event date (e.g. 2026-09-18 or Sep), event type..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-[#5C6CA8]/20 text-sm text-[#18203B] placeholder:text-[#566085]/60 focus:outline-hidden focus:border-[#4E458E] transition-colors font-medium"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3.5 py-3 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] font-semibold focus:outline-hidden focus:border-[#4E458E]"
                >
                  <option value="all">All Event Types</option>
                  {eventCategories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => setActiveTab('bookings')}
                  className="tactile-pill-btn px-4 py-3 font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="tabular-nums">Open Full Bookings ({filteredBookings.length})</span>
                  <ChevronDown className="w-3.5 h-3.5 -rotate-90" />
                </button>
              </div>
            </div>

            {/* Quick Matching Event Items when searching (2-col grid) */}
            {searchQuery && (
              <div className="pt-3 border-t border-[#5C6CA8]/15 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#566085]">
                  <span className="font-semibold text-[#4E458E] tabular-nums">
                    Found {filteredBookings.length} matching event{filteredBookings.length === 1 ? '' : 's'} for &ldquo;{searchQuery}&rdquo;
                  </span>
                  <button
                    onClick={() => setActiveTab('bookings')}
                    className="text-xs text-[#2B5C8F] hover:text-[#18203B] font-bold cursor-pointer"
                  >
                    View in Bookings Management →
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredBookings.slice(0, 4).map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBookingDetails(b)}
                      className="p-3 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 hover:border-[#4E458E]/45 cursor-pointer transition-all flex items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5 truncate">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="text-xs font-bold text-[#18203B] truncate">{b.clientName}</span>
                          <span className="text-[11px] text-[#4E458E] capitalize font-mono">{b.eventType}</span>
                        </div>
                        <p className="text-[11px] text-[#566085] flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-[#2B5C8F]" />
                          <span className="tabular-nums">{b.eventDate}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{b.location}</span>
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-bold capitalize shrink-0 ${
                          b.status === 'confirmed'
                            ? 'text-[#2B5C8F]'
                            : b.status === 'pending'
                            ? 'text-[#B55432]'
                            : 'text-[#566085]'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Analytics */}
          {isBookingsLoading ? (
            <AdminAnalyticsSkeleton />
          ) : (
            <AdminDashboardAnalytics bookings={bookings} inventory={inventory} />
          )}

          {/* Direct Unfinished Client Payments Follow-up Banner */}
          <div className="p-6 rounded-3xl border border-[#E79E7F]/45 bg-[#FCE4D8]/45 text-[#18203B] space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="w-8 h-8 rounded-xl bg-white border border-[#E79E7F]/45 flex items-center justify-center text-[#B55432]">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <h3 className="text-lg font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em]">
                    Unfinished Client Payments &amp; Balance Reminders
                  </h3>
                  <span className="text-xs text-[#B55432] font-bold font-mono tabular-nums">
                    · {unpaidBookingsCount} Pending
                  </span>
                </div>
                <p className="text-xs text-[#566085]">
                  Track clients who have not completed full payment and send payment reminder emails with invoice balances.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('payments')}
                className="tactile-pill-btn px-4 py-2.5 font-extrabold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>Open Payment Reminders Hub →</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Quick Actions & Recent Bookings */}
            <div className="lg:col-span-8 space-y-6">
              <div className="p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-[#18203B] flex items-center gap-2 font-['Syne'] tracking-[-0.03em]">
                    <Clock className="w-4 h-4 text-[#4E458E]" />
                    <span>Recent Event Production Schedules</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('bookings')}
                    className="text-xs font-bold text-[#4E458E] hover:text-[#18203B] cursor-pointer tabular-nums whitespace-nowrap"
                  >
                    View All ({bookings.length}) →
                  </button>
                </div>

                <div className="space-y-3">
                  {bookings.slice(0, 5).map((booking) => (
                    <div
                      key={booking.id}
                      className="p-4 rounded-xl border border-[#5C6CA8]/15 bg-[#F4F8FE] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#4E458E] tabular-nums">
                            {booking.referenceNumber}
                          </span>
                          <span className="text-xs font-bold text-[#18203B]">{booking.clientName}</span>
                        </div>
                        <p className="text-[11px] text-[#566085] tabular-nums">
                          <span className="capitalize">{booking.eventType.replace('_', ' ')}</span> · {booking.eventDate} ({booking.guestCount} guests) · {booking.location}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={booking.status}
                          onChange={(e) => updateBookingStatus(booking.id, e.target.value as BookingStatus)}
                          className={`text-xs px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                            booking.status === 'confirmed'
                              ? 'bg-[#DCEBF9] text-[#2B5C8F] border-[#9CC8EC]'
                              : booking.status === 'pending'
                              ? 'bg-[#FCE4D8] text-[#B55432] border-[#E79E7F]'
                              : booking.status === 'completed'
                              ? 'bg-[#EFEAF9] text-[#4E458E] border-[#C3B4EE]'
                              : 'bg-white text-[#566085] border-[#5C6CA8]/20'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button
                          onClick={() => setSelectedBookingDetails(booking)}
                          className="p-1.5 rounded-lg border border-[#5C6CA8]/20 bg-white hover:border-[#4E458E]/40 text-[#18203B] cursor-pointer"
                          title="View Full Client Order"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: 3D Operations Footprint, Fleet Dispatch & Account Security */}
            <div className="lg:col-span-4 space-y-6">
              {/* Interactive 3D Executive Fleet & Production Summary */}
              <div className="p-5 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-3 shadow-xs">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#18203B] font-['Syne']">3D Operations Footprint</span>
                  <span className="font-mono text-[11px] text-[#4E458E] font-semibold tabular-nums">
                    {confirmedCount} Active · {availableFleetUnits} Ready
                  </span>
                </div>
                <Summary3DPreview
                  mode="summary"
                  scaleFactor={Math.min(1.16, 0.92 + (confirmedCount / 20) * 0.22)}
                  label="Fleet Dispatch Overview"
                  sublabel={`${totalFleetUnits} Rig Units`}
                  heightClass="h-40"
                />
              </div>

              <div className="p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-4 shadow-xs">
                <h3 className="text-base font-bold text-[#18203B] flex items-center gap-2 font-['Syne'] tracking-[-0.03em]">
                  <Boxes className="w-4 h-4 text-[#2B5C8F]" />
                  <span>Fleet Depot Dispatch Status</span>
                </h3>

                <div className="space-y-3">
                  {inventory.slice(0, 4).map((item) => (
                    <div key={item.id} className="p-3 rounded-xl border border-[#5C6CA8]/15 bg-[#F4F8FE] text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#18203B] truncate">{item.name}</span>
                        <span className="text-[#4E458E] font-mono font-bold tabular-nums">
                          {item.availableQuantity} / {item.totalQuantity}
                        </span>
                      </div>
                      <div className="w-full bg-[#DCEBF9] rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#7BAEE2] to-[#8F7CDA] h-1.5 rounded-full"
                          style={{ width: `${(item.availableQuantity / item.totalQuantity) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setActiveTab('inventory')}
                  className="btn-effect-magnetic-outline w-full py-2.5 font-semibold text-xs text-center block cursor-pointer"
                >
                  Manage All Fleet Inventory →
                </button>
              </div>

              {/* Account Security & Password Quick Card */}
              <div className="p-6 rounded-3xl border border-[#C3B4EE]/60 bg-[#EFEAF9]/65 text-[#18203B] space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#18203B] flex items-center gap-2 font-['Syne'] tracking-[-0.03em]">
                    <KeyRound className="w-4 h-4 text-[#4E458E]" />
                    <span>Account Security</span>
                  </h3>
                  <span className="text-[11px] font-semibold text-[#2B5C8F]">Protected</span>
                </div>
                <p className="text-xs text-[#566085] leading-relaxed">
                  All staff passwords are masked and stored using salted hashing. Update your password anytime from this console.
                </p>
                <button
                  type="button"
                  onClick={() => openChangePasswordModal()}
                  className="tactile-pill-btn w-full py-2.5 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Change Admin Password</span>
                </button>
                {isMajorAdmin && (
                  <div className="pt-2 border-t border-[#C3B4EE]/40 space-y-1.5">
                    <p className="text-[11px] text-[#566085]">
                      Need a completely fresh slate? Use split confirm below to erase all business data across the site while keeping your admin login.
                    </p>
                    <SplitConfirmButton
                      intent="danger"
                      triggerLabel="Clear All Workspace Data"
                      cancelLabel="Keep Data"
                      confirmLabel="Confirm Wipe All"
                      className="w-full justify-center"
                      title="Permanently wipe all bookings, services, gallery, inventory, reviews, categories, and logs"
                      onConfirm={() => wipeAllWorkspaceData()}
                    />
                  </div>
                )}
              </div>

              {/* Site-Wide Live Announcement Broadcast Card */}
              <div className="p-6 rounded-3xl border border-[#F7B89B]/55 bg-[#FCE4D8]/35 text-[#18203B] space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#18203B] flex items-center gap-2 font-['Syne'] tracking-[-0.03em]">
                    <Bell className="w-4 h-4 text-[#B55432]" />
                    <span>Live Site Banner</span>
                  </h3>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-[#4E458E]">
                    <input
                      type="checkbox"
                      checked={bannerDraft.enabled}
                      onChange={(e) => {
                        const enabled = e.target.checked;
                        setBannerDraft((prev) => ({ ...prev, enabled }));
                        updateAnnouncement({
                          ...bannerDraft,
                          enabled,
                        });
                      }}
                      className="accent-[#4E458E] rounded cursor-pointer"
                    />
                    <span>{bannerDraft.enabled ? 'Visible' : 'Hidden'}</span>
                  </label>
                </div>
                <p className="text-[11px] text-[#566085] leading-relaxed">
                  Publish an instant top notice (promotions, seasonal tent slots, or urgent updates) seen live by all visitors.
                </p>
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={bannerDraft.badge}
                      onChange={(e) => setBannerDraft((prev) => ({ ...prev, badge: e.target.value }))}
                      placeholder="Badge (e.g. SBL LIVE)"
                      className="px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    />
                    <select
                      value={bannerDraft.actionType}
                      onChange={(e) => setBannerDraft((prev) => ({ ...prev, actionType: e.target.value as any }))}
                      className="px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    >
                      <option value="booking">Action: Book Event</option>
                      <option value="calendar">Action: Dates</option>
                      <option value="gallery">Action: Portfolio</option>
                      <option value="whatsapp">Action: WhatsApp</option>
                      <option value="phone">Action: Call</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={bannerDraft.message}
                    onChange={(e) => setBannerDraft((prev) => ({ ...prev, message: e.target.value }))}
                    placeholder="Type live visitor announcement..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                  />
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateAnnouncement({
                          enabled: bannerDraft.message.trim().length > 0 ? true : bannerDraft.enabled,
                          badge: bannerDraft.badge.trim() || 'SBL EVENTS',
                          message: bannerDraft.message.trim(),
                          actionText: bannerDraft.actionText || 'Book Event',
                          actionType: bannerDraft.actionType,
                        })
                      }
                      className="btn-effect-peach flex-1 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Publish Banner</span>
                    </button>
                    {(announcement.enabled || announcement.message.trim().length > 0) && (
                      <SplitConfirmButton
                        compact
                        intent="danger"
                        triggerLabel="Remove"
                        cancelLabel="Keep"
                        confirmLabel="Clear Banner"
                        title="Remove live banner across the entire site"
                        onConfirm={() => {
                          clearAnnouncement();
                          setBannerDraft((prev) => ({ ...prev, enabled: false, message: '' }));
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Admin Activity Log Accountability Preview Card */}
          <div
            id="overview-admin-activity-log"
            className="p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-4 shadow-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#5C6CA8]/15 pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#18203B] flex items-center gap-2 font-['Syne'] tracking-[-0.03em]">
                  <History className="w-5 h-5 text-[#4E458E]" />
                  <span>Admin Activity Log — Recent Critical Edits, Deletions &amp; Actions</span>
                </h3>
                <p className="text-xs text-[#566085] mt-0.5">
                  Live accountability feed recording edits, deletions, staff actions, and password updates with timestamps and user details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('activity_logs')}
                className="btn-effect-shimmer px-4 py-2 font-bold text-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
              >
                <History className="w-3.5 h-3.5" />
                <span className="tabular-nums">Open Full Activity Log ({activityLogs.length}) →</span>
              </button>
            </div>

            {activityLogs.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/15 text-center text-xs text-[#566085]">
                No administrative actions recorded yet. Critical edits, deletions, and security changes will appear here automatically.
              </div>
            ) : (
              <div className="space-y-2.5">
                {activityLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-2xl border border-[#5C6CA8]/15 bg-[#F4F8FE] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap text-[11px] text-[#566085]">
                        <span
                          className={`font-bold capitalize ${
                            log.category === 'deletion'
                              ? 'text-[#B55432]'
                              : log.category === 'admin_action'
                              ? 'text-[#4E458E]'
                              : 'text-[#2B5C8F]'
                          }`}
                        >
                          {log.category.replace('_', ' ')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold text-[#4E458E]">{log.action}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          by <strong className="text-[#18203B]">{log.performedBy?.name || 'System'}</strong>{' '}
                          <span className="font-mono text-[10px] text-[#566085]">
                            ({log.performedBy?.userId || 'system'} · {log.performedBy?.role || 'Staff'})
                          </span>
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#18203B] truncate">{log.title}</p>
                    </div>
                    <span className="text-[11px] font-mono text-[#566085] shrink-0 tabular-nums">
                      {new Date(log.timestamp).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: BOOKINGS MANAGEMENT */}
      {/* ========================================================= */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          {/* Search & Export Toolbar with Expand/Collapse & Buffer info */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-xs">
            <div className="flex items-center gap-3 flex-1 flex-wrap">
              <div className="relative flex-1 min-w-[240px] sm:max-w-sm">
                <Search className="w-4 h-4 absolute left-3 top-3 text-[#566085]" />
                <input
                  type="text"
                  placeholder="Search client name, event date (e.g. Sep or 2026-09), event type..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs text-[#18203B] placeholder:text-[#566085]/70 focus:outline-hidden focus:border-[#4E458E]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-[#566085] hover:text-[#18203B] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs text-[#18203B] font-semibold focus:outline-hidden focus:border-[#4E458E]"
              >
                <option value="all" className="bg-[#F9FBFF] text-[#18203B]">All Statuses ({bookings.length})</option>
                <option value="pending" className="bg-[#F9FBFF] text-[#18203B]">Pending ({bookings.filter(b => b.status === 'pending').length})</option>
                <option value="confirmed" className="bg-[#F9FBFF] text-[#18203B]">Confirmed ({bookings.filter(b => b.status === 'confirmed').length})</option>
                <option value="completed" className="bg-[#F9FBFF] text-[#18203B]">Completed ({bookings.filter(b => b.status === 'completed').length})</option>
                <option value="cancelled" className="bg-[#F9FBFF] text-[#18203B]">Cancelled ({bookings.filter(b => b.status === 'cancelled').length})</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs text-[#4E458E] font-semibold focus:outline-hidden focus:border-[#4E458E]"
              >
                <option value="all" className="bg-[#F9FBFF] text-[#18203B]">All Categories</option>
                {eventCategories.map((cat) => (
                  <option key={cat.id} value={cat.slug} className="bg-[#F9FBFF] text-[#18203B]">
                    {cat.name}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5 border-l border-[#5C6CA8]/20 pl-3">
                <button
                  onClick={expandAllBookings}
                  className="btn-effect-magnetic-outline px-3 py-1.5 text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  title="Expand all orders to view full equipment specifications"
                >
                  <ChevronDown className="w-3.5 h-3.5 text-[#4E458E]" />
                  <span>Expand All Orders</span>
                </button>
                <button
                  onClick={collapseAllBookings}
                  className="btn-effect-magnetic-outline px-3 py-1.5 text-[11px] font-semibold text-[#566085] hover:text-[#18203B] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  title="Collapse all rows"
                >
                  <ChevronUp className="w-3.5 h-3.5 text-[#566085]" />
                  <span>Collapse All</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Touch Cards vs Wide Table View Switcher */}
              <div className="flex items-center p-1 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20">
                <button
                  type="button"
                  onClick={() => setBookingViewMode('cards')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    bookingViewMode === 'cards'
                      ? 'bg-[#4E458E] text-white shadow-xs'
                      : 'text-[#566085] hover:text-[#18203B]'
                  }`}
                  title="Touch-optimized Cards with Swipe-to-Delete"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Touch Cards · Swipe</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBookingViewMode('table')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    bookingViewMode === 'table'
                      ? 'bg-[#4E458E] text-white shadow-xs'
                      : 'text-[#566085] hover:text-[#18203B]'
                  }`}
                  title="Standard Wide Table View"
                >
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>Table View</span>
                </button>
              </div>

              {/* Quick Buffer Indicator */}
              <div 
                onClick={() => setActiveTab('calendar')}
                className="px-3 py-1.5 rounded-xl bg-[#F4F8FE] hover:border-[#4E458E]/40 border border-[#5C6CA8]/20 text-[#566085] hover:text-[#18203B] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                title="Click to adjust unavailable buffer days in Calendar settings"
              >
                <Sliders className="w-3.5 h-3.5 text-[#4E458E]" />
                <span>Pre-Event Buffer: {bufferDaysBefore} Days</span>
              </div>

              <button
                id="admin-bookings-export-csv-btn"
                type="button"
                onClick={handleExportCSV}
                className="btn-effect-shimmer px-4 py-2 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-[#2B5C8F]" />
                <span>Download All CSV</span>
              </button>

              <button
                onClick={() => setIsManualBookingOpen(true)}
                className="tactile-pill-btn px-4 py-2 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Booking</span>
              </button>
            </div>
          </div>

          {/* BULK SELECTION & ACTION BAR */}
          <AnimatePresence>
            {selectedBookingIds.size > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.99 }}
                transition={{ duration: 0.18 }}
                className="p-4 rounded-3xl border border-[#4E458E]/35 bg-[#EFEAF9] text-[#18203B] shadow-lg shadow-[#5C6CA8]/15 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#4E458E] text-white flex items-center justify-center font-extrabold text-sm font-mono tabular-nums">
                    {selectedBookingIds.size}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[#18203B] text-sm flex items-center gap-2">
                      <span>{selectedBookingIds.size} Booking{selectedBookingIds.size > 1 ? 's' : ''} Selected</span>
                      <span className="text-[11px] text-[#566085] font-normal tabular-nums">
                        · of {filteredBookings.length} filtered
                      </span>
                    </h3>
                    <p className="text-xs text-[#566085] mt-0.5">
                      {selectedUnpaidBookingsList.length > 0 ? (
                        <span className="text-[#18203B] font-semibold">
                          {selectedUnpaidBookingsList.length} client{selectedUnpaidBookingsList.length > 1 ? 's' : ''} with unpaid balances totaling{' '}
                          <strong className="font-mono text-[#4E458E] underline tabular-nums">{formatUGX(totalSelectedBalance)}</strong>
                        </span>
                      ) : (
                        <span className="text-[#566085]">All selected bookings are settled or fully paid</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Bulk Email Reminders Button */}
                  <button
                    onClick={() => {
                      setBulkEmailSubject(`Payment Reminder: SBL Event Logistics Invoice & Balance Due`);
                      setBulkEmailCustomMessage(
                        `Dear Valued Client,\n\nThis is a friendly reminder from SBL Events regarding the outstanding balance for your upcoming event.\n\nPlease find your booking reference and settle the remaining deposit to ensure uninterrupted staging, sound, and mega-tent rigging.\n\nThank you for choosing SBL Events.`
                      );
                      setIsBulkEmailModalOpen(true);
                    }}
                    className="tactile-pill-btn px-4 py-2 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Bulk Reminders ({selectedUnpaidBookingsList.length > 0 ? selectedUnpaidBookingsList.length : selectedBookingIds.size})</span>
                  </button>

                  {/* Bulk Status Update Dropdown */}
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleBulkStatusChange(e.target.value as BookingStatus);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                    className="px-3 py-2 rounded-xl bg-[#F9FBFF] hover:border-[#4E458E]/40 text-[#18203B] border border-[#5C6CA8]/20 text-xs font-bold transition-all focus:outline-hidden cursor-pointer"
                  >
                    <option value="" disabled className="bg-[#F9FBFF] text-[#566085]">Set Status For All...</option>
                    <option value="confirmed" className="bg-[#F9FBFF] text-[#18203B]">Mark Confirmed (Place in Calendar)</option>
                    <option value="completed" className="bg-[#F9FBFF] text-[#18203B]">Mark Completed</option>
                    <option value="pending" className="bg-[#F9FBFF] text-[#18203B]">Mark Pending</option>
                    <option value="cancelled" className="bg-[#F9FBFF] text-[#18203B]">Mark Cancelled</option>
                  </select>

                  {/* Bulk Delete Button */}
                  <button
                    onClick={() => setIsBulkDeleteModalOpen(true)}
                    className="btn-effect-peach px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete ({selectedBookingIds.size})</span>
                  </button>

                  {/* Deselect All */}
                  <button
                    onClick={handleDeselectAll}
                    className="btn-effect-magnetic-outline px-3.5 py-2 text-xs font-semibold text-[#566085] hover:text-[#18203B] cursor-pointer"
                  >
                    Deselect
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bookings View: Skeleton, Empty State, Touch Cards, or Table View */}
          {isBookingsLoading ? (
            <AdminBookingsTableSkeleton rowCount={6} />
          ) : filteredBookings.length === 0 ? (
            <div className="p-12 text-center rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B]">
              <Search className="w-12 h-12 text-[#566085] mx-auto mb-3 opacity-60" />
              <h3 className="text-lg font-bold text-[#18203B] font-['Syne']">No Bookings Found</h3>
              <p className="text-xs text-[#566085] mt-1 max-w-sm mx-auto">
                No event bookings match your current search query or active filter criteria. Try resetting filters or creating a new booking.
              </p>
            </div>
          ) : bookingViewMode === 'cards' ? (
            <div className="space-y-4">
              {/* Calendar Overlap Warning Banner */}
              {activeOverlapConflictsCount > 0 && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:px-4 sm:py-3.5 rounded-2xl bg-[#FCE4D8]/85 border border-[#B55432]/30 text-xs text-[#18203B] animate-fade-in">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-white/80 border border-[#B55432]/25 text-[#B55432] flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-4 h-4" />
                    </span>
                    <div>
                      <span className="font-bold text-[#B55432]">Schedule Overlap Alert:</span>{' '}
                      <span className="text-[#566085]">
                        {activeOverlapConflictsCount} pending booking{activeOverlapConflictsCount > 1 ? 's collide' : ' collides'} directly with existing confirmed dates in the calendar.
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const firstConflicted = filteredBookings.find((b) => {
                        const c = bookingConflicts.get(b.id);
                        return c && c.hasConflict && c.severity === 'critical';
                      });
                      if (firstConflicted) {
                        const c = bookingConflicts.get(firstConflicted.id);
                        if (c) handleInspectConflict(firstConflicted, c);
                      }
                    }}
                    className="tactile-pill-btn px-3.5 py-1.5 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect First Conflict</span>
                  </button>
                </div>
              )}

              {/* Touch Device Gesture Affordance Banner */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 p-3.5 sm:px-4 sm:py-3 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs text-[#18203B]">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-xl bg-[#EFEAF9] border border-[#C3B4EE]/50 text-[#4E458E] flex items-center justify-center shrink-0">
                    <MoveLeft className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-bold text-[#18203B]">Swipe to Delete Enabled:</span>{' '}
                    <span className="text-[#566085]">
                      On any touch device or mouse, drag a card left to quickly delete with verification. Tap full specs to inspect order equipment.
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono font-bold text-[#4E458E] tabular-nums">
                    {filteredBookings.length} {filteredBookings.length === 1 ? 'Event' : 'Events'}
                  </span>
                </div>
              </div>

              {/* Grid of Swipeable Booking Cards (Strictly 2 per row on desktop) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredBookings.map((b) => (
                  <SwipeableBookingCard
                    key={b.id}
                    booking={b}
                    services={services}
                    isSelected={selectedBookingIds.has(b.id)}
                    onToggleSelect={(e) => handleToggleSelectOne(b.id, e)}
                    onDeleteRequest={handleDeleteRequest}
                    onViewDetails={(bk) => setSelectedBookingDetails(bk)}
                    onViewEmail={(bk) => {
                      triggerMockEmailConfirmation({
                        referenceNumber: bk.referenceNumber,
                        clientName: bk.clientName,
                        email: bk.email,
                        phone: bk.phone,
                        eventType: bk.eventType,
                        eventDate: bk.eventDate,
                        location: bk.location,
                        durationDays: bk.durationDays,
                        guestCount: bk.guestCount,
                        selectedServices: bk.selectedServices,
                        customRequests: bk.customRequests,
                        createdAt: bk.createdAt,
                      });
                    }}
                    onUpdateStatus={(id, status) => handleRequestStatusChange(id, status)}
                    conflict={bookingConflicts.get(b.id)}
                    onInspectConflict={handleInspectConflict}
                    isExpanded={expandedBookingIds.has(b.id)}
                    onToggleExpand={() => toggleExpandBooking(b.id)}
                    formatUGX={formatUGX}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] overflow-hidden text-[#18203B] shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EBF3FC] border-b border-[#5C6CA8]/20 text-[#566085] font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-4 w-10 text-center" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={handleToggleSelectAll}
                        className="p-1 rounded-md text-[#4E458E] hover:text-[#18203B] transition-colors cursor-pointer"
                        title={isAllFilteredSelected ? "Deselect All" : "Select All Filtered"}
                      >
                        {isAllFilteredSelected ? (
                          <CheckSquare className="w-4 h-4 text-[#4E458E]" />
                        ) : isIndeterminate ? (
                          <MinusSquare className="w-4 h-4 text-[#4E458E]" />
                        ) : (
                          <Square className="w-4 h-4 text-[#566085]" />
                        )}
                      </button>
                    </th>
                    <th className="p-4 w-10"></th>
                    <th className="p-4">Reference</th>
                    <th className="p-4">Client &amp; Contact</th>
                    <th className="p-4">Event Details</th>
                    <th className="p-4">Date &amp; Location</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5C6CA8]/15">
                  {filteredBookings.map((b) => {
                    const isExpanded = expandedBookingIds.has(b.id);
                    const isSelected = selectedBookingIds.has(b.id);
                    const orderedServicesList = b.selectedServices.map(
                      (sId) => services.find((srv) => srv.id === sId) || { id: sId, title: sId, basePrice: 0, category: 'equipment' as ServiceCategory, shortDesc: 'Specialized event equipment hire', tagline: '', fullDesc: '', image: '', galleryImages: [], priceUnit: 'per event', features: [], specs: [], b2bAvailable: false }
                    );

                    return (
                      <React.Fragment key={b.id}>
                        <tr 
                          className={`transition-colors cursor-pointer ${
                            isSelected 
                              ? 'bg-[#EFEAF9]/80' 
                              : isExpanded 
                              ? 'bg-[#F4F8FE]' 
                              : 'hover:bg-[#EBF3FC]/55'
                          }`}
                          onClick={() => toggleExpandBooking(b.id)}
                        >
                          <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={(e) => handleToggleSelectOne(b.id, e)}
                              className="p-1 rounded-md text-[#4E458E] hover:text-[#18203B] transition-colors cursor-pointer"
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-[#4E458E]" />
                              ) : (
                                <Square className="w-4 h-4 text-[#566085]" />
                              )}
                            </button>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleExpandBooking(b.id);
                              }}
                              className="p-1 rounded-md hover:bg-[#EFEAF9] text-[#4E458E] transition-colors cursor-pointer"
                              title={isExpanded ? 'Collapse order specs' : 'Expand order specs'}
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-[#4E458E]" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-[#566085]" />
                              )}
                            </button>
                          </td>
                          <td className="p-4 font-mono font-bold text-[#4E458E] tabular-nums">
                            <div className="flex items-center gap-1.5">
                              <span>{b.referenceNumber}</span>
                            </div>
                            <span className="text-[10px] text-[#566085] font-normal block mt-0.5 tabular-nums">
                              {b.createdAt}
                            </span>
                            {(() => {
                              const conflict = bookingConflicts.get(b.id);
                              if (!conflict || !conflict.hasConflict) return null;
                              return (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleInspectConflict(b, conflict);
                                  }}
                                  className={`mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-transform hover:scale-105 ${
                                    conflict.severity === 'critical'
                                      ? 'bg-[#FDF0EB] text-[#B83B28] border border-[#E89B82]/50'
                                      : 'bg-[#FCE4D8] border border-[#B55432]/35 text-[#B55432]'
                                  }`}
                                  title="Click to inspect reservation date conflict"
                                >
                                  <AlertTriangle className="w-3 h-3" />
                                  <span>{conflict.severity === 'critical' ? 'Overlap Alert' : 'Logistics Buffer'}</span>
                                </button>
                              );
                            })()}
                          </td>
                          <td className="p-4" onClick={(e) => e.stopPropagation()}>
                            <span className="font-bold text-[#18203B] block">{b.clientName}</span>
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              <a
                                href={`tel:${b.phone}`}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F4F8FE] hover:border-[#4E458E]/40 border border-[#5C6CA8]/20 text-[#18203B] text-[11px] font-semibold transition-colors font-mono tabular-nums"
                                title="Call Client"
                              >
                                <Phone className="w-3 h-3 text-[#2B5C8F]" />
                                <span>{b.phone}</span>
                              </a>
                              <a
                                href={`https://wa.me/${b.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${b.clientName}, this is SBL Events regarding your booking request #${b.referenceNumber} for ${b.eventType.replace('_', ' ')} on ${b.eventDate}.`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-effect-shimmer inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-bold"
                                title="WhatsApp Client"
                              >
                                <MessageCircle className="w-3 h-3 text-[#2B5C8F]" />
                                <span>WhatsApp</span>
                              </a>
                            </div>
                            {b.email && (
                              <a href={`mailto:${b.email}`} className="text-[#566085] text-[10px] hover:text-[#18203B] block truncate max-w-[170px] mt-0.5">
                                {b.email}
                              </a>
                            )}
                          </td>
                          <td className="p-4">
                            <span className="capitalize font-semibold text-[#18203B] block">{b.eventType.replace('_', ' ')}</span>
                            <span className="text-[11px] text-[#566085] tabular-nums">{b.guestCount} guests · {b.durationDays || 1} day{(b.durationDays || 1) > 1 ? 's' : ''}</span>
                          </td>
                          <td className="p-4">
                            <span className="font-semibold text-[#18203B] block tabular-nums">{b.eventDate}</span>
                            <span className="text-[11px] text-[#566085] truncate max-w-[150px] block">{b.location}</span>
                          </td>
                          <td className="p-4 font-mono font-bold text-[#2B5C8F] whitespace-nowrap tabular-nums">
                            {formatUGX(b.estimatedTotal)}
                          </td>
                          <td className="p-4" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={b.status}
                              onChange={(e) => handleRequestStatusChange(b.id, e.target.value as BookingStatus)}
                              className={`text-xs px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                                b.status === 'confirmed'
                                  ? 'bg-[#4E458E] text-white border-[#4E458E]'
                                  : b.status === 'pending'
                                  ? 'bg-[#FCE4D8] text-[#B55432] border-[#B55432]/30'
                                  : b.status === 'completed'
                                  ? 'bg-[#DCEBF9] text-[#2B5C8F] border-[#2B5C8F]/30'
                                  : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/20'
                              }`}
                            >
                              <option value="pending" className="bg-[#F9FBFF] text-[#18203B]">Pending</option>
                              <option value="confirmed" className="bg-[#F9FBFF] text-[#18203B]">Confirmed</option>
                              <option value="completed" className="bg-[#F9FBFF] text-[#18203B]">Completed</option>
                              <option value="cancelled" className="bg-[#F9FBFF] text-[#18203B]">Cancelled</option>
                            </select>
                          </td>
                          <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  triggerMockEmailConfirmation({
                                    referenceNumber: b.referenceNumber,
                                    clientName: b.clientName,
                                    email: b.email,
                                    phone: b.phone,
                                    eventType: b.eventType,
                                    eventDate: b.eventDate,
                                    location: b.location,
                                    durationDays: b.durationDays,
                                    guestCount: b.guestCount,
                                    selectedServices: b.selectedServices,
                                    customRequests: b.customRequests,
                                    createdAt: b.createdAt,
                                  });
                                }}
                                className="btn-effect-magnetic-outline p-1.5 text-[#4E458E] cursor-pointer"
                                title="View / Resend Client Email Confirmation Receipt"
                              >
                                <Mail className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setSelectedBookingDetails(b)}
                                className="btn-effect-glass-3d p-1.5 text-[#2B5C8F] cursor-pointer"
                                title="View Full Booking Modal"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <SplitConfirmButton
                                compact
                                intent="danger"
                                triggerLabel="Delete"
                                cancelLabel="Keep"
                                confirmLabel="Confirm"
                                title="Delete booking permanently"
                                onConfirm={() => deleteBooking(b.id)}
                              />
                            </div>
                          </td>
                        </tr>

                        {/* EXPANDABLE ROW: EXACT CLIENT ORDER DETAILS */}
                        {isExpanded && (
                          <tr className="bg-[#F4F8FE] border-b border-[#5C6CA8]/20">
                            <td colSpan={9} className="p-5 sm:p-6 space-y-5">
                              <div className="flex flex-col lg:flex-row items-start justify-between gap-4 pb-4 border-b border-[#5C6CA8]/15">
                                <div>
                                  <div className="flex items-center gap-2.5 text-xs">
                                    <span className="text-[#4E458E] font-mono font-bold tabular-nums">
                                      {b.referenceNumber}
                                    </span>
                                    <span className="text-[#566085]" aria-hidden="true">·</span>
                                    <span className="text-[#566085] font-semibold">
                                      Order Specifications &amp; Client Selections
                                    </span>
                                    <span className="text-[#566085]" aria-hidden="true">·</span>
                                    <span className={`font-bold capitalize ${
                                      b.status === 'confirmed'
                                        ? 'text-[#2B5C8F]'
                                        : 'text-[#B55432]'
                                    }`}>
                                      {b.status}
                                    </span>
                                  </div>
                                  <h4 className="text-base font-extrabold text-[#18203B] mt-1 font-['Syne']">
                                    {b.clientName} &bull; <span className="capitalize">{b.eventType.replace('_', ' ')}</span> on {b.eventDate} ({b.durationDays || 1} Day{(b.durationDays || 1) > 1 ? 's' : ''})
                                  </h4>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap">
                                  {b.status !== 'confirmed' && (
                                    <button
                                      onClick={() => updateBookingStatus(b.id, 'confirmed')}
                                      className="tactile-pill-btn px-3.5 py-1.5 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Confirm &amp; Lock to Calendar</span>
                                    </button>
                                  )}
                                  <a
                                    href={`https://wa.me/${b.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                      `*SBL EVENTS INVOICE & ORDER SUMMARY*\n` +
                                      `Reference: ${b.referenceNumber}\n` +
                                      `Client: ${b.clientName}\n` +
                                      `Event: ${b.eventType.toUpperCase()} on ${b.eventDate} (${b.durationDays || 1} day)\n` +
                                      `Location: ${b.location} (${b.guestCount} Guests)\n` +
                                      `Ordered Equipment:\n` +
                                      orderedServicesList.map(s => ` - ${s.title}`).join('\n') +
                                      (b.addons && b.addons.length > 0 ? `\nAdd-ons:\n` + b.addons.map(a => ` - ${a.name} (Qty: ${a.quantity})`).join('\n') : '') +
                                      `\n*Estimated Total: ${formatUGX(b.estimatedTotal)}*\n` +
                                      `Dispatch Office: Lwengo, Uganda (Hotline: +256 752 420 911)`
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-effect-shimmer px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5 text-[#2B5C8F]" />
                                    <span>Send WhatsApp Quote</span>
                                  </a>
                                  <button
                                    onClick={() => setSelectedBookingDetails(b)}
                                    className="btn-effect-glass-3d px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <FileText className="w-3.5 h-3.5 text-[#4E458E]" />
                                    <span>Full Specs Modal</span>
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Ordered Services & Equipment List */}
                                <div className="space-y-3">
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#566085] flex items-center gap-1.5">
                                    <Layers className="w-3.5 h-3.5 text-[#4E458E]" />
                                    <span>Ordered Services &amp; Equipment Packages ({orderedServicesList.length})</span>
                                  </span>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {orderedServicesList.map((srv, idx) => (
                                      <div key={idx} className="p-3.5 rounded-2xl bg-[#F9FBFF] border border-[#5C6CA8]/20 space-y-1.5">
                                        <div className="flex items-center justify-between">
                                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4E458E]">
                                            {srv.category}
                                          </span>
                                          <span className="font-mono font-bold text-[#18203B] text-xs tabular-nums">
                                            From {formatUGX(srv.basePrice)}
                                          </span>
                                        </div>
                                        <h5 className="font-bold text-[#18203B] text-xs">{srv.title}</h5>
                                        <p className="text-[11px] text-[#566085] line-clamp-2 leading-relaxed">
                                          {srv.shortDesc}
                                        </p>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Itemized Add-ons */}
                                  {b.addons && b.addons.length > 0 && (
                                    <div className="pt-2">
                                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#566085] block mb-2">
                                        Itemized Extra Add-Ons ({b.addons.length})
                                      </span>
                                      <div className="rounded-xl border border-[#5C6CA8]/20 bg-[#F9FBFF] overflow-hidden">
                                        <table className="w-full text-left text-xs">
                                          <thead className="bg-[#EBF3FC] text-[#566085] text-[10px] uppercase border-b border-[#5C6CA8]/20">
                                            <tr>
                                              <th className="p-2.5">Item</th>
                                              <th className="p-2.5 text-center">Qty</th>
                                              <th className="p-2.5 text-right">Unit Price</th>
                                              <th className="p-2.5 text-right">Subtotal</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-[#5C6CA8]/15">
                                            {b.addons.map((add, idx) => (
                                              <tr key={idx}>
                                                <td className="p-2.5 font-semibold text-[#18203B]">{add.name}</td>
                                                <td className="p-2.5 text-center font-mono text-[#566085] tabular-nums">{add.quantity}</td>
                                                <td className="p-2.5 text-right font-mono text-[#566085] tabular-nums">{formatUGX(add.price)}</td>
                                                <td className="p-2.5 text-right font-mono font-bold text-[#2B5C8F] tabular-nums">{formatUGX(add.price * add.quantity)}</td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Event & Logistics Configuration Details */}
                                <div className="p-4 rounded-2xl bg-[#F9FBFF] border border-[#5C6CA8]/20 space-y-3">
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#566085] flex items-center gap-1.5">
                                    <Sliders className="w-3.5 h-3.5 text-[#4E458E]" />
                                    <span>Logistics &amp; Venue Setup</span>
                                  </span>

                                  <div className="space-y-2 text-xs divide-y divide-[#5C6CA8]/15">
                                    <div className="flex justify-between items-center pt-1">
                                      <span className="text-[#566085]">Venue Surface:</span>
                                      <span className="font-semibold text-[#18203B] capitalize">{b.venueType?.replace('_', ' ') || 'Outdoor grass'}</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-2">
                                      <span className="text-[#566085]">Guest Capacity:</span>
                                      <span className="font-semibold text-[#18203B] tabular-nums">{b.guestCount} attendees</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-2">
                                      <span className="text-[#566085]">Tent Requirements:</span>
                                      <span className="font-semibold text-[#18203B]">{b.tentSizeNeeded || 'Standard Marquee'}</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-2">
                                      <span className="text-[#566085]">Lighting Profile:</span>
                                      <span className="font-semibold text-[#18203B]">{b.lightingStyle || 'Warm Wash & Uplighting'}</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-2">
                                      <span className="text-[#566085]">Power Source:</span>
                                      <span className="font-semibold text-[#18203B] capitalize">{b.powerRequirement?.replace('_', ' ') || 'Generator Needed'}</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-2">
                                      <span className="text-[#566085]">Duration:</span>
                                      <span className="font-semibold text-[#18203B] tabular-nums">{b.durationDays || 1} Full Day{(b.durationDays || 1) > 1 ? 's' : ''}</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-2">
                                      <span className="text-[#566085]">Pre-Event Buffer:</span>
                                      <span className="font-bold text-[#4E458E] tabular-nums">{bufferDaysBefore} Days Reserved</span>
                                    </div>
                                  </div>

                                  {b.customRequests && (
                                    <div className="pt-2 border-t border-[#5C6CA8]/15">
                                      <span className="text-[10px] text-[#566085] block mb-1">Client Special Instructions:</span>
                                      <p className="text-xs text-[#18203B]/85 bg-[#F4F8FE] p-2.5 rounded-xl border border-[#5C6CA8]/15 leading-relaxed italic">
                                        &ldquo;{b.customRequests}&rdquo;
                                      </p>
                                    </div>
                                  )}

                                  <div className="pt-3 border-t border-[#5C6CA8]/15 flex items-center justify-between">
                                    <span className="font-bold text-[#18203B] text-xs">Total Order Value:</span>
                                    <span className="font-mono font-extrabold text-[#2B5C8F] text-sm tabular-nums">
                                      {formatUGX(b.estimatedTotal)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: CALENDAR AVAILABILITY & MONTHLY SCHEDULE OVERVIEW */}
      {/* ========================================================= */}
      {activeTab === 'calendar' && (
        <AdminMonthlyCalendar
          onOpenBookingDetails={(b) => setSelectedBookingDetails(b)}
          onOpenManualBooking={() => setIsManualBookingOpen(true)}
          onOpenAddEventSlot={() => setIsAddCalEventOpen(true)}
        />
      )}

      {/* ========================================================= */}
      {/* TAB 5: INVENTORY FLEET CONTROL */}
      {/* ========================================================= */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#18203B] font-['Syne'] tracking-[-0.03em]">Equipment Fleet &amp; B2B Sub-Rental Inventory</h2>
              <p className="text-xs text-[#566085] mt-1">Add equipment, adjust available quantities, and set day rates for wholesale leasing.</p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddInventoryOpen(true)}
              className="tactile-pill-btn px-4 py-2.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Equipment</span>
            </button>
          </div>

          {inventory.length === 0 ? (
            <div className="p-10 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-center space-y-3">
              <Boxes className="w-9 h-9 text-[#4E458E] mx-auto" />
              <h3 className="text-base font-bold text-[#18203B] font-['Syne']">No Equipment Added Yet</h3>
              <p className="text-xs text-[#566085] max-w-md mx-auto">
                Add your tents, stage trusses, LED walls, sound rigs, and generators to make them visible to clients and B2B partners.
              </p>
              <button
                type="button"
                onClick={() => setIsAddInventoryOpen(true)}
                className="tactile-pill-btn px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Equipment Item</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {inventory.map((item) => (
                <div 
                  key={item.id} 
                  className="p-5 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] hover:border-[#4E458E]/40 transition-all flex flex-col justify-between relative group shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-2 text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-[#4E458E]">
                        {item.category}
                      </span>
                      <span className="font-medium text-[#566085]">
                        {item.b2bEligible ? 'B2B Hire Ready' : 'Managed Fleet'}
                      </span>
                    </div>
                    <h4 className="font-extrabold text-sm text-[#18203B] line-clamp-1 group-hover:text-[#4E458E] transition-colors font-['Syne']">{item.name}</h4>
                    {item.specs && <p className="text-[11px] text-[#566085] line-clamp-1 mt-1">{item.specs}</p>}
                  </div>
                  
                  {editingInvId === item.id ? (
                    <div className="space-y-2 pt-3 border-t border-[#5C6CA8]/15 text-xs mt-3">
                      <div>
                        <label className="text-[10px] text-[#566085] font-bold">Available / Total</label>
                        <div className="flex items-center gap-2 mt-0.5">
                          <input
                            type="number"
                            value={invAvailable}
                            onChange={(e) => setInvAvailable(Number(e.target.value))}
                            className="w-20 px-2 py-1 rounded-lg bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] font-mono font-bold tabular-nums focus:outline-hidden focus:border-[#4E458E]"
                          />
                          <span className="text-[#566085]">/</span>
                          <input
                            type="number"
                            value={invTotal}
                            onChange={(e) => setInvTotal(Number(e.target.value))}
                            className="w-20 px-2 py-1 rounded-lg bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] font-mono font-bold tabular-nums focus:outline-hidden focus:border-[#4E458E]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] text-[#566085] font-bold">Day Rate (UGX)</label>
                        <input
                          type="number"
                          value={invRate}
                          onChange={(e) => setInvRate(Number(e.target.value))}
                          className="w-full px-2 py-1 rounded-lg bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] font-mono font-bold tabular-nums mt-0.5 focus:outline-hidden focus:border-[#4E458E]"
                        />
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => handleSaveInventory(item)}
                          className="tactile-pill-btn flex-1 py-1.5 font-bold text-xs cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingInvId(null)}
                          className="btn-effect-magnetic-outline px-3 py-1.5 text-[#566085] hover:text-[#18203B] font-semibold text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5 pt-3 border-t border-[#5C6CA8]/15 text-xs mt-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[#566085]">In Stock:</span>
                        <span className="font-bold text-[#18203B] font-mono tabular-nums">
                          {item.availableQuantity} of {item.totalQuantity}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[#566085]">Daily Rate:</span>
                        <span className="font-black text-[#2B5C8F] font-mono text-sm tabular-nums">
                          {formatUGX(item.dailyRate)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => startEditInventory(item)}
                          className="btn-effect-glass-3d flex-1 py-2 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Edit Stock &amp; Pricing</span>
                        </button>
                        <SplitConfirmButton
                          compact
                          intent="danger"
                          triggerLabel="Delete"
                          cancelLabel="Keep"
                          confirmLabel="Confirm"
                          title="Permanently remove equipment item"
                          onConfirm={() => deleteInventoryItem(item.id)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 6: TESTIMONIALS VERIFICATION */}
      {/* ========================================================= */}
      {activeTab === 'testimonials' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#18203B] font-['Syne'] tracking-[-0.03em]">Client Reviews Moderation</h2>
              <p className="text-xs text-[#566085] mt-1">Approve client feedback or add verified client reviews to publish on your website.</p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddTestimonialOpen(true)}
              className="tactile-pill-btn px-4 py-2.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Client Review</span>
            </button>
          </div>

          {testimonials.length === 0 ? (
            <div className="p-10 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-center space-y-3">
              <Star className="w-9 h-9 text-[#B55432] mx-auto" />
              <h3 className="text-base font-bold text-[#18203B] font-['Syne']">No Client Reviews Yet</h3>
              <p className="text-xs text-[#566085] max-w-md mx-auto">
                Add verified client testimonials here or approve incoming feedback submitted by visitors.
              </p>
              <button
                type="button"
                onClick={() => setIsAddTestimonialOpen(true)}
                className="tactile-pill-btn px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Review</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((test) => (
                <div key={test.id} className="p-6 rounded-2xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-4 flex flex-col justify-between shadow-xs">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[#B55432]">
                        {[...Array(test.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#F7B89B] text-[#B55432]" />
                        ))}
                      </div>
                      <span className={`text-[11px] font-bold ${
                        test.approved ? 'text-[#2B5C8F]' : 'text-[#B55432]'
                      }`}>
                        {test.approved ? 'Published' : 'Needs Approval'}
                      </span>
                    </div>

                    <p className="text-xs italic text-[#18203B]/85 leading-relaxed">&ldquo;{test.content}&rdquo;</p>
                    <div className="pt-2">
                      <strong className="text-[#18203B] text-xs block">{test.author}</strong>
                      <span className="text-[#566085] text-[11px]">{test.companyOrEvent}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#5C6CA8]/15 flex items-center justify-between gap-2">
                    {!test.approved && (
                      <button
                        onClick={() => approveTestimonial(test.id)}
                        className="tactile-pill-btn flex-1 py-1.5 font-bold text-xs cursor-pointer"
                      >
                        Approve &amp; Publish
                      </button>
                    )}
                    <SplitConfirmButton
                      compact
                      intent="danger"
                      triggerLabel="Delete"
                      cancelLabel="Keep"
                      confirmLabel="Confirm"
                      className="ml-auto"
                      title="Permanently delete client review"
                      onConfirm={() => deleteTestimonial(test.id)}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: ACTIVITY LOGS & AUDIT TRAIL */}
      {/* ========================================================= */}
      {activeTab === 'activity_logs' && (
        <AdminActivityLogsSection 
          onNavigateToBooking={(refNum) => {
            setSearchQuery(refNum);
            setActiveTab('bookings');
            showToast('Navigated to Booking', `Filtered table for booking #${refNum}.`, 'info');
          }}
          onNavigateToSettings={() => {
            setActiveTab('overview');
            showToast('Settings & Controls', 'Navigated to Dashboard Operations settings.', 'info');
          }}
        />
      )}

      {/* ========================================================= */}
      {/* TAB: TIKTOK LIVE HUB & SHOWCASE REELS */}
      {/* ========================================================= */}
      {activeTab === 'tiktok' && (
        <AdminTikTokSection />
      )}

      {/* ========================================================= */}
      {/* MODAL: SUB-ADMIN EMPLOYEE REGISTRATION / EDIT (Major Admin Only) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isEmployeeModalOpen && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsEmployeeModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-lg w-full rounded-3xl p-6 sm:p-8 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-2xl shadow-[#5C6CA8]/20 space-y-6 my-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#5C6CA8]/15 pb-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEmployeeModalOpen(false)}
                    className="btn-effect-magnetic-outline px-3 py-1.5 flex items-center gap-1 text-xs font-bold cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-[#4E458E]" />
                    <h3 className="text-lg font-bold text-[#18203B] font-['Syne']">
                      {editingEmployee ? 'Edit Sub-Admin Employee' : 'Create New Sub-Admin Staff'}
                    </h3>
                  </div>
                </div>
                <button
                  onClick={() => setIsEmployeeModalOpen(false)}
                  className="p-1.5 rounded-full text-[#566085] hover:text-[#18203B] hover:bg-[#EBF3FC] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEmployee} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                      User ID (Login Username)
                    </label>
                    <input
                      type="text"
                      value={empUserId}
                      onChange={(e) => setEmpUserId(e.target.value)}
                      placeholder="e.g. sbl 1005"
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] text-xs font-mono focus:outline-hidden focus:border-[#4E458E]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                      {editingEmployee ? 'Reset Password (optional)' : 'Initial Password'}
                    </label>
                    <input
                      type="password"
                      value={empPassword}
                      onChange={(e) => setEmpPassword(e.target.value)}
                      placeholder={editingEmployee ? 'Leave blank to keep current password' : 'Minimum 4 characters'}
                      autoComplete="new-password"
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] text-xs font-mono focus:outline-hidden focus:border-[#4E458E]"
                      required={!editingEmployee}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                    Employee Full Name
                  </label>
                  <input
                    type="text"
                    value={empName}
                    onChange={(e) => setEmpName(e.target.value)}
                    placeholder="e.g. Valerie Sserwadda"
                    className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] text-xs focus:outline-hidden focus:border-[#4E458E]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={empEmail}
                      onChange={(e) => setEmpEmail(e.target.value)}
                      placeholder="employee@sblevents.com"
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] text-xs focus:outline-hidden focus:border-[#4E458E]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                      Phone Contact
                    </label>
                    <input
                      type="tel"
                      value={empPhone}
                      onChange={(e) => setEmpPhone(e.target.value)}
                      placeholder="+256 700 000 000"
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] text-xs font-mono focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                      Departmental Role
                    </label>
                    <select
                      value={empRole}
                      onChange={(e) => {
                        const r = e.target.value as AdminRole;
                        setEmpRole(r);
                        if (r === 'operations_manager') setEmpRoleTitle('Operations & Dispatch Lead');
                        if (r === 'tent_rigging_lead') setEmpRoleTitle('Mega Tent & Rigging Supervisor');
                        if (r === 'av_sound_engineer') setEmpRoleTitle('Lead Sound & Audio Engineer');
                        if (r === 'lighting_visuals_lead') setEmpRoleTitle('Intelligent Lighting & LED Lead');
                        if (r === 'booking_coordinator') setEmpRoleTitle('Senior Booking Coordinator');
                        if (r === 'finance_invoicing') setEmpRoleTitle('Finance & Billing Officer');
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] text-xs focus:outline-hidden focus:border-[#4E458E]"
                    >
                      <option value="operations_manager" className="bg-[#F9FBFF]">Operations Manager</option>
                      <option value="tent_rigging_lead" className="bg-[#F9FBFF]">Tent &amp; Stage Lead</option>
                      <option value="av_sound_engineer" className="bg-[#F9FBFF]">Sound &amp; Audio Engineer</option>
                      <option value="lighting_visuals_lead" className="bg-[#F9FBFF]">Lighting &amp; LED Tech</option>
                      <option value="booking_coordinator" className="bg-[#F9FBFF]">Booking Coordinator</option>
                      <option value="finance_invoicing" className="bg-[#F9FBFF]">Finance &amp; Invoicing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                      Custom Role Title
                    </label>
                    <input
                      type="text"
                      value={empRoleTitle}
                      onChange={(e) => setEmpRoleTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] text-xs focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>
                </div>

                {/* Custom Permissions Toggles */}
                <div className="space-y-2 pt-2 border-t border-[#5C6CA8]/15">
                  <span className="text-xs font-bold text-[#18203B] block">
                    Assigned Administrative Permissions:
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 cursor-pointer hover:border-[#4E458E]/40">
                      <input
                        type="checkbox"
                        checked={empPerms.canManageBookings}
                        onChange={(e) => setEmpPerms({ ...empPerms, canManageBookings: e.target.checked })}
                        className="accent-[#4E458E] rounded"
                      />
                      <span>Manage Bookings</span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 cursor-pointer hover:border-[#4E458E]/40">
                      <input
                        type="checkbox"
                        checked={empPerms.canManageCalendar}
                        onChange={(e) => setEmpPerms({ ...empPerms, canManageCalendar: e.target.checked })}
                        className="accent-[#4E458E] rounded"
                      />
                      <span>Manage Calendar</span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 cursor-pointer hover:border-[#4E458E]/40">
                      <input
                        type="checkbox"
                        checked={empPerms.canManageInventory}
                        onChange={(e) => setEmpPerms({ ...empPerms, canManageInventory: e.target.checked })}
                        className="accent-[#4E458E] rounded"
                      />
                      <span>Manage Inventory</span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 cursor-pointer hover:border-[#4E458E]/40">
                      <input
                        type="checkbox"
                        checked={empPerms.canManageTestimonials}
                        onChange={(e) => setEmpPerms({ ...empPerms, canManageTestimonials: e.target.checked })}
                        className="accent-[#4E458E] rounded"
                      />
                      <span>Approve Reviews</span>
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#5C6CA8]/15">
                  <button
                    type="button"
                    onClick={() => setIsEmployeeModalOpen(false)}
                    className="btn-effect-magnetic-outline px-4 py-2 text-[#566085] hover:text-[#18203B] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back / Cancel</span>
                  </button>
                  <button
                    type="submit"
                    className="tactile-pill-btn px-6 py-2 font-extrabold text-xs cursor-pointer"
                  >
                    {editingEmployee ? 'Save Changes' : 'Register Sub-Admin'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: MANUAL BOOKING CREATION */}
      <AnimatePresence>
        {isManualBookingOpen && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsManualBookingOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full rounded-3xl p-6 sm:p-8 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-2xl shadow-[#5C6CA8]/20 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#5C6CA8]/15 pb-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsManualBookingOpen(false)}
                    className="btn-effect-magnetic-outline px-2.5 py-1 flex items-center gap-1 text-xs font-bold cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <h3 className="text-base font-bold text-[#18203B] font-['Syne']">Manual Event Entry</h3>
                </div>
                <button onClick={() => setIsManualBookingOpen(false)} className="text-[#566085] hover:text-[#18203B] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleManualBookingSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#18203B]/80 font-semibold mb-1">Client Full Name</label>
                  <input
                    type="text"
                    value={manualClient}
                    onChange={(e) => setManualClient(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[#18203B]/80 font-semibold mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={manualPhone}
                    onChange={(e) => setManualPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] font-mono focus:outline-hidden focus:border-[#4E458E]"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Event Category</label>
                    <select
                      value={manualType}
                      onChange={(e) => setManualType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    >
                      {eventCategories.length > 0 ? (
                        eventCategories.map((cat) => (
                          <option key={cat.id} value={cat.slug} className="bg-[#F9FBFF]">
                            {cat.name}
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="wedding" className="bg-[#F9FBFF]">Wedding &amp; Kwanjula</option>
                          <option value="corporate" className="bg-[#F9FBFF]">Corporate Gala</option>
                          <option value="concert_festival" className="bg-[#F9FBFF]">Concert &amp; Festival</option>
                          <option value="cultural_religious" className="bg-[#F9FBFF]">Cultural / Religious</option>
                          <option value="private_party" className="bg-[#F9FBFF]">Private Celebration</option>
                          <option value="tent_lending_b2b" className="bg-[#F9FBFF]">B2B Equipment Hire</option>
                        </>
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Total (UGX)</label>
                    <input
                      type="number"
                      value={manualTotal}
                      onChange={(e) => setManualTotal(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] font-mono tabular-nums focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsManualBookingOpen(false)}
                    className="btn-effect-magnetic-outline py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    className="tactile-pill-btn flex-1 py-2.5 font-bold cursor-pointer"
                  >
                    Create Booking Entry
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: ADD CALENDAR EVENT */}
      <AnimatePresence>
        {isAddCalEventOpen && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsAddCalEventOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full rounded-3xl p-6 sm:p-8 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-2xl shadow-[#5C6CA8]/20 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#5C6CA8]/15 pb-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsAddCalEventOpen(false)}
                    className="btn-effect-magnetic-outline px-2.5 py-1 flex items-center gap-1 text-xs font-bold cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <h3 className="text-base font-bold text-[#18203B] font-['Syne']">Add Schedule Slot</h3>
                </div>
                <button onClick={() => setIsAddCalEventOpen(false)} className="text-[#566085] hover:text-[#18203B] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddCalEventSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#18203B]/80 font-semibold mb-1">Event Title</label>
                  <input
                    type="text"
                    value={calTitle}
                    onChange={(e) => setCalTitle(e.target.value)}
                    placeholder="e.g. VIP Gala: State Banquet"
                    className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Start Date</label>
                    <input
                      type="date"
                      value={calStartDate}
                      onChange={(e) => setCalStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] [color-scheme:light] focus:outline-hidden focus:border-[#4E458E]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">End Date</label>
                    <input
                      type="date"
                      value={calEndDate}
                      onChange={(e) => setCalEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] [color-scheme:light] focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#18203B]/80 font-semibold mb-1">Location</label>
                  <input
                    type="text"
                    value={calLocation}
                    onChange={(e) => setCalLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                  />
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddCalEventOpen(false)}
                    className="btn-effect-magnetic-outline py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    className="tactile-pill-btn flex-1 py-2.5 font-bold cursor-pointer"
                  >
                    Save to Schedule
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: VIEW BOOKING DETAILS */}
      <AnimatePresence>
        {selectedBookingDetails && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedBookingDetails(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl w-full rounded-3xl p-6 sm:p-8 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-2xl shadow-[#5C6CA8]/20 space-y-5 my-8 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#5C6CA8]/15 pb-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedBookingDetails(null)}
                    className="btn-effect-magnetic-outline px-2.5 py-1.5 flex items-center gap-1 text-xs font-bold cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#4E458E] tabular-nums">
                        {selectedBookingDetails.referenceNumber}
                      </span>
                      <span className="text-[#566085]" aria-hidden="true">·</span>
                      <span className={`font-bold capitalize ${
                        selectedBookingDetails.status === 'confirmed'
                          ? 'text-[#2B5C8F]'
                          : 'text-[#B55432]'
                      }`}>
                        {selectedBookingDetails.status}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-[#18203B] mt-0.5 font-['Syne']">
                      {selectedBookingDetails.clientName}
                    </h3>
                  </div>
                </div>
                <button onClick={() => setSelectedBookingDetails(null)} className="text-[#566085] hover:text-[#18203B] p-1.5 rounded-lg hover:bg-[#EBF3FC] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* 3D Event Rigging & Pavilion Summary */}
                <Summary3DPreview
                  mode={selectedBookingDetails.eventType}
                  scaleFactor={Math.min(1.16, 0.9 + ((selectedBookingDetails.guestCount || 300) / 1800) * 0.25)}
                  label="Event Rigging 3D Summary"
                  sublabel={selectedBookingDetails.referenceNumber}
                  heightClass="h-44"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20">
                  <div>
                    <span className="text-[#566085] block text-[10px]">Client Phone / Direct Contact:</span>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="font-semibold text-[#18203B] font-mono tabular-nums">{selectedBookingDetails.phone}</span>
                      <a
                        href={`tel:${selectedBookingDetails.phone}`}
                        className="px-2 py-0.5 rounded bg-[#F9FBFF] hover:border-[#4E458E]/40 text-[#2B5C8F] border border-[#5C6CA8]/20 flex items-center gap-1 font-semibold"
                        title="Call"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`https://wa.me/${selectedBookingDetails.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${selectedBookingDetails.clientName}, this is SBL Events regarding booking #${selectedBookingDetails.referenceNumber}.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-effect-shimmer px-2.5 py-0.5 flex items-center gap-1 font-bold"
                        title="WhatsApp"
                      >
                        <MessageCircle className="w-3 h-3 text-[#2B5C8F]" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                  <div>
                    <span className="text-[#566085] block text-[10px]">Email Address:</span>
                    <span className="font-semibold text-[#18203B] truncate block mt-1">{selectedBookingDetails.email || 'None Provided'}</span>
                  </div>
                  <div>
                    <span className="text-[#566085] block text-[10px]">Event Date &amp; Duration:</span>
                    <span className="font-semibold text-[#18203B] mt-1 block tabular-nums">
                      {selectedBookingDetails.eventDate} ({selectedBookingDetails.durationDays || 1} Full Day{(selectedBookingDetails.durationDays || 1) > 1 ? 's' : ''})
                    </span>
                  </div>
                  <div>
                    <span className="text-[#566085] block text-[10px]">Location &amp; Expected Guests:</span>
                    <span className="font-semibold text-[#18203B] mt-1 block tabular-nums">
                      {selectedBookingDetails.location} · {selectedBookingDetails.guestCount} attendees
                    </span>
                  </div>
                </div>

                {/* Ordered Services & Specifications */}
                <div>
                  <span className="text-[#566085] font-bold uppercase tracking-wider text-[11px] block mb-2">
                    Ordered Services &amp; Equipment Packages ({selectedBookingDetails.selectedServices.length})
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {selectedBookingDetails.selectedServices.map((sId) => {
                      const s = services.find((srv) => srv.id === sId);
                      return (
                        <div key={sId} className="p-3 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase text-[#4E458E]">
                              {s?.category || 'Equipment'}
                            </span>
                            <span className="font-mono font-bold text-[#18203B] text-xs tabular-nums">
                              {s ? `From ${formatUGX(s.basePrice)}` : ''}
                            </span>
                          </div>
                          <h6 className="font-bold text-[#18203B] text-xs">{s ? s.title : sId}</h6>
                          <p className="text-[11px] text-[#566085] line-clamp-2">{s?.shortDesc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Add-ons Breakdown if any */}
                {selectedBookingDetails.addons && selectedBookingDetails.addons.length > 0 && (
                  <div>
                    <span className="text-[#566085] font-bold uppercase tracking-wider text-[11px] block mb-1.5">
                      Selected Add-Ons &amp; Extras
                    </span>
                    <div className="rounded-xl border border-[#5C6CA8]/20 bg-[#F4F8FE] overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#EBF3FC] text-[#566085] text-[10px] uppercase border-b border-[#5C6CA8]/20">
                          <tr>
                            <th className="p-2.5">Item</th>
                            <th className="p-2.5 text-center">Quantity</th>
                            <th className="p-2.5 text-right">Unit Price</th>
                            <th className="p-2.5 text-right">Subtotal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#5C6CA8]/15">
                          {selectedBookingDetails.addons.map((add, idx) => (
                            <tr key={idx}>
                              <td className="p-2.5 font-semibold text-[#18203B]">{add.name}</td>
                              <td className="p-2.5 text-center font-mono text-[#566085] tabular-nums">{add.quantity}</td>
                              <td className="p-2.5 text-right font-mono text-[#566085] tabular-nums">{formatUGX(add.price)}</td>
                              <td className="p-2.5 text-right font-mono font-bold text-[#2B5C8F] tabular-nums">{formatUGX(add.price * add.quantity)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Venue & Logistics (2-Column Grid) */}
                <div className="p-3.5 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20 grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-[#566085] block text-[10px]">Surface:</span>
                    <span className="font-semibold text-[#18203B] capitalize">{selectedBookingDetails.venueType?.replace('_', ' ') || 'Outdoor grass'}</span>
                  </div>
                  <div>
                    <span className="text-[#566085] block text-[10px]">Tent Style:</span>
                    <span className="font-semibold text-[#18203B]">{selectedBookingDetails.tentSizeNeeded || 'Standard Marquee'}</span>
                  </div>
                  <div>
                    <span className="text-[#566085] block text-[10px]">Lighting:</span>
                    <span className="font-semibold text-[#18203B]">{selectedBookingDetails.lightingStyle || 'Warm Wash'}</span>
                  </div>
                  <div>
                    <span className="text-[#566085] block text-[10px]">Power Generator:</span>
                    <span className="font-semibold text-[#18203B] capitalize">{selectedBookingDetails.powerRequirement?.replace('_', ' ') || 'Included'}</span>
                  </div>
                </div>

                {selectedBookingDetails.customRequests && (
                  <div>
                    <span className="text-[#566085] block mb-1 text-[11px] font-bold">Custom Client Special Requests:</span>
                    <p className="p-3 rounded-xl bg-[#F4F8FE] text-[#18203B]/85 border border-[#5C6CA8]/15 leading-relaxed italic">
                      &ldquo;{selectedBookingDetails.customRequests}&rdquo;
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-[#5C6CA8]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[#566085] block text-[10px]">Calendar Logistics Status:</span>
                    <span className={`inline-flex items-center gap-1.5 font-bold text-xs mt-1 ${
                      selectedBookingDetails.status === 'confirmed' 
                        ? 'text-[#2B5C8F]'
                        : 'text-[#B55432]'
                    }`}>
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{selectedBookingDetails.status === 'confirmed' ? 'Placed in Public Calendar (Pre-Event Buffer Active)' : 'Pending Confirmation'}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
                    <SplitConfirmButton
                      compact
                      intent="danger"
                      triggerLabel="Delete Booking"
                      cancelLabel="Keep"
                      confirmLabel="Delete Permanently"
                      title="Permanently delete this booking record"
                      onConfirm={() => {
                        const targetId = selectedBookingDetails.id;
                        deleteBooking(targetId);
                        setSelectedBookingDetails(null);
                      }}
                    />

                    <button
                      onClick={() => {
                        triggerMockEmailConfirmation({
                          referenceNumber: selectedBookingDetails.referenceNumber,
                          clientName: selectedBookingDetails.clientName,
                          email: selectedBookingDetails.email,
                          phone: selectedBookingDetails.phone,
                          eventType: selectedBookingDetails.eventType,
                          eventDate: selectedBookingDetails.eventDate,
                          location: selectedBookingDetails.location,
                          durationDays: selectedBookingDetails.durationDays,
                          guestCount: selectedBookingDetails.guestCount,
                          selectedServices: selectedBookingDetails.selectedServices,
                          customRequests: selectedBookingDetails.customRequests,
                          createdAt: selectedBookingDetails.createdAt,
                        });
                      }}
                      className="btn-effect-glass-3d flex-1 sm:flex-none px-4 py-2.5 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#4E458E]" />
                      <span>Email Receipt</span>
                    </button>

                    {selectedBookingDetails.status !== 'confirmed' && (
                      <button
                        onClick={() => {
                          updateBookingStatus(selectedBookingDetails.id, 'confirmed');
                          setSelectedBookingDetails({ ...selectedBookingDetails, status: 'confirmed' });
                        }}
                        className="tactile-pill-btn flex-1 sm:flex-none px-4 py-2.5 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirm &amp; Place in Calendar</span>
                      </button>
                    )}
                    <div className="text-right ml-auto sm:ml-2">
                      <span className="text-[10px] text-[#566085] block">Estimated Total</span>
                      <span className="text-lg font-extrabold text-[#2B5C8F] font-mono tabular-nums">
                        {formatUGX(selectedBookingDetails.estimatedTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* BULK DELETE CONFIRMATION MODAL */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isBulkDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg rounded-3xl border border-[#B83B28]/30 bg-[#F9FBFF] text-[#18203B] shadow-2xl shadow-[#5C6CA8]/20 p-6 space-y-5"
            >
              <div className="flex items-center gap-3 text-[#18203B]">
                <div className="w-12 h-12 rounded-2xl bg-[#FDF0EB] border border-[#E89B82]/50 text-[#B83B28] flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#18203B] font-['Syne']">Confirm Bulk Deletion</h3>
                  <p className="text-xs text-[#566085]">This action will permanently delete multiple event orders.</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20 space-y-2">
                <p className="text-xs text-[#566085]">
                  You are about to delete <strong className="text-[#18203B] font-mono text-sm tabular-nums">{selectedBookingIds.size}</strong> selected booking record{selectedBookingIds.size > 1 ? 's' : ''}:
                </p>
                <div className="max-h-40 overflow-y-auto space-y-1 pr-1 divide-y divide-[#5C6CA8]/15 text-[11px]">
                  {selectedBookingsList.map((b) => (
                    <div key={b.id} className="pt-1.5 flex items-center justify-between text-[#566085]">
                      <span className="font-bold text-[#18203B] truncate max-w-[200px]">{b.clientName}</span>
                      <span className="font-mono text-[#4E458E] tabular-nums">{b.referenceNumber}</span>
                      <span className="text-[#566085] tabular-nums">{b.eventDate}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-[#B55432] font-semibold pt-2 border-t border-[#5C6CA8]/15">
                  Any associated public calendar reservations will also be removed immediately.
                </p>
              </div>

              <div className="pt-2">
                <SplitConfirmButton
                  mode="always-split"
                  intent="danger"
                  cancelLabel="Cancel & Keep"
                  confirmLabel={`Confirm Delete (${selectedBookingIds.size})`}
                  onCancel={() => setIsBulkDeleteModalOpen(false)}
                  onConfirm={handleConfirmBulkDelete}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* BULK EMAIL PAYMENT REMINDERS MODAL */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isBulkEmailModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-xl rounded-3xl border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-2xl shadow-[#5C6CA8]/20 p-6 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#5C6CA8]/15">
                <div className="flex items-center gap-3 text-[#4E458E]">
                  <div className="w-12 h-12 rounded-2xl bg-[#EFEAF9] border border-[#C3B4EE]/50 flex items-center justify-center">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-[#18203B] font-['Syne']">Bulk Payment Reminder Dispatch</h3>
                    <p className="text-xs text-[#566085]">
                      Send personalized payment reminders to clients with outstanding balances.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsBulkEmailModalOpen(false)}
                  className="p-1.5 rounded-lg text-[#566085] hover:text-[#18203B] hover:bg-[#EBF3FC] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Target Recipients List */}
              <div className="p-3.5 rounded-2xl bg-[#F4F8FE] border border-[#5C6CA8]/20 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#18203B] tabular-nums">
                    Recipients ({selectedBookingsList.length})
                  </span>
                  <span className="font-mono text-[#4E458E] font-bold tabular-nums">
                    Total Balance: {formatUGX(totalSelectedBalance)}
                  </span>
                </div>
                <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1 divide-y divide-[#5C6CA8]/15 text-[11px]">
                  {selectedBookingsList.map((b) => {
                    const balance = b.balanceDue !== undefined ? b.balanceDue : (b.estimatedTotal || 0) - (b.amountPaid || 0);
                    return (
                      <div key={b.id} className="pt-1.5 flex items-center justify-between text-[#566085]">
                        <div>
                          <span className="font-bold text-[#18203B] block">{b.clientName}</span>
                          <span className="text-[10px] text-[#566085]">{b.email || 'No email (SMS/Call default)'} · {b.phone}</span>
                        </div>
                        <div className="text-right">
                          <span className={`font-mono font-bold block tabular-nums ${balance > 0 ? 'text-[#B55432]' : 'text-[#2B5C8F]'}`}>
                            {balance > 0 ? `Due: ${formatUGX(balance)}` : 'Fully Paid'}
                          </span>
                          <span className="text-[9px] text-[#566085] font-mono tabular-nums">#{b.referenceNumber}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Email Subject */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18203B]/80 block">Email Subject</label>
                <input
                  type="text"
                  value={bulkEmailSubject}
                  onChange={(e) => setBulkEmailSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                />
              </div>

              {/* Email Body / Custom Note */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18203B]/80 block">
                  Reminder Message (Included with invoice breakdown)
                </label>
                <textarea
                  rows={4}
                  value={bulkEmailCustomMessage}
                  onChange={(e) => setBulkEmailCustomMessage(e.target.value)}
                  placeholder="Enter custom reminder note for clients..."
                  className="w-full p-3 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs text-[#18203B] focus:outline-hidden focus:border-[#4E458E] leading-relaxed resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#5C6CA8]/15">
                <div className="text-[11px] text-[#566085] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4E458E]" />
                  <span>Dispatches through SBL verified notification gateway</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsBulkEmailModalOpen(false)}
                    className="btn-effect-magnetic-outline px-4 py-2 text-[#566085] hover:text-[#18203B] font-semibold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmBulkSendEmail}
                    className="tactile-pill-btn px-5 py-2.5 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Reminders to All</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Swipe-to-Delete Confirmation Modal for Touch & Single Item Management */}
      <DeleteBookingModal
        isOpen={isSingleDeleteModalOpen}
        booking={deleteModalBooking}
        onClose={() => {
          setIsSingleDeleteModalOpen(false);
          setDeleteModalBooking(null);
        }}
        onConfirm={handleConfirmDeleteBooking}
        formatUGX={formatUGX}
      />

      {/* Calendar Overlap & Logistics Conflict Inspection Modal */}
      <BookingConflictAlertModal
        isOpen={isConflictModalOpen}
        booking={selectedConflictBooking}
        conflict={selectedConflictDetails}
        onClose={() => {
          setIsConflictModalOpen(false);
          setSelectedConflictBooking(null);
          setSelectedConflictDetails(null);
        }}
        onNavigateToCalendar={() => {
          setIsConflictModalOpen(false);
          setActiveTab('calendar');
        }}
      />

      {/* Intercept Modal: Confirming an Overlapping Booking */}
      <ConfirmOverlapBookingModal
        isOpen={isConfirmOverlapModalOpen}
        booking={pendingConfirmOverlapBooking}
        conflict={pendingConfirmOverlapDetails}
        onClose={() => {
          setIsConfirmOverlapModalOpen(false);
          setPendingConfirmOverlapBooking(null);
          setPendingConfirmOverlapDetails(null);
        }}
        onProceedAnyway={handleForceConfirmOverlap}
      />

      {/* ========================================================= */}
      {/* MODAL: CHANGE ADMIN PASSWORD (Strictly Masked Inputs) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isChangePasswordModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsChangePasswordModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md rounded-3xl p-6 sm:p-8 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-2xl shadow-[#5C6CA8]/20 space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#5C6CA8]/15 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#FCE4D8] border border-[#F7B89B]/60 text-[#B55432] flex items-center justify-center">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-[#18203B] font-['Syne']">Change Admin Password</h3>
                    <p className="text-xs text-[#566085]">All password fields stay masked for security</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsChangePasswordModalOpen(false)}
                  className="p-1.5 rounded-full text-[#566085] hover:text-[#18203B] hover:bg-[#EBF3FC] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
                {isMajorAdmin && (
                  <div>
                    <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                      Target Staff Account
                    </label>
                    <select
                      value={cpTargetUserId}
                      onChange={(e) => setCpTargetUserId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs font-semibold text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    >
                      {adminUsers.map((u) => (
                        <option key={u.id} value={u.id} className="bg-[#F9FBFF] text-[#18203B]">
                          {u.name} ({u.userId}) {u.id === currentAdminUser?.id ? '— Your Account' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                    {cpTargetUserId && cpTargetUserId !== currentAdminUser?.id
                      ? 'Your Current Major Admin Password'
                      : 'Current Password'}
                  </label>
                  <input
                    type="password"
                    value={cpCurrentPassword}
                    onChange={(e) => setCpCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs text-[#18203B] font-mono focus:outline-hidden focus:border-[#4E458E]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={cpNewPassword}
                    onChange={(e) => setCpNewPassword(e.target.value)}
                    placeholder="Minimum 4 characters"
                    autoComplete="new-password"
                    minLength={4}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs text-[#18203B] font-mono focus:outline-hidden focus:border-[#4E458E]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18203B]/80 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={cpConfirmPassword}
                    onChange={(e) => setCpConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    autoComplete="new-password"
                    minLength={4}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-xs text-[#18203B] font-mono focus:outline-hidden focus:border-[#4E458E]"
                    required
                  />
                </div>

                {cpError && (
                  <div className="p-3 rounded-xl bg-[#FDF0EB] border border-[#E89B82]/50 text-xs font-semibold text-[#B83B28] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#B83B28] shrink-0" />
                    <span>{cpError}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#5C6CA8]/15">
                  <button
                    type="button"
                    onClick={() => setIsChangePasswordModalOpen(false)}
                    className="btn-effect-magnetic-outline px-4 py-2.5 text-[#566085] hover:text-[#18203B] text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="tactile-pill-btn px-5 py-2.5 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Save New Password</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: ADD EQUIPMENT INVENTORY ITEM */}
      <AnimatePresence>
        {isAddInventoryOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsAddInventoryOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full rounded-3xl p-6 sm:p-8 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-2xl space-y-4 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#5C6CA8]/15 pb-3">
                <h3 className="text-base font-bold text-[#18203B] font-['Syne']">Add Equipment to Fleet</h3>
                <button
                  type="button"
                  onClick={() => setIsAddInventoryOpen(false)}
                  className="text-[#566085] hover:text-[#18203B] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddInventorySubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#18203B]/80 font-semibold mb-1">Equipment Name *</label>
                  <input
                    type="text"
                    required
                    value={newInvName}
                    onChange={(e) => setNewInvName(e.target.value)}
                    placeholder="e.g. 20m x 40m Clear-Span Marquee"
                    className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Category *</label>
                    <input
                      type="text"
                      required
                      value={newInvCategory}
                      onChange={(e) => setNewInvCategory(e.target.value)}
                      placeholder="e.g. Mega Tents, Audio, LED"
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Unit Label</label>
                    <input
                      type="text"
                      value={newInvUnit}
                      onChange={(e) => setNewInvUnit(e.target.value)}
                      placeholder="e.g. Complete Rig / Event"
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] focus:outline-hidden focus:border-[#4E458E]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Total Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={newInvTotal}
                      onChange={(e) => setNewInvTotal(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Available</label>
                    <input
                      type="number"
                      min={0}
                      value={newInvAvailable}
                      onChange={(e) => setNewInvAvailable(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Rate (UGX)</label>
                    <input
                      type="number"
                      min={0}
                      value={newInvDailyRate}
                      onChange={(e) => setNewInvDailyRate(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#18203B]/80 font-semibold mb-1">Technical Specs</label>
                  <textarea
                    rows={2}
                    value={newInvSpecs}
                    onChange={(e) => setNewInvSpecs(e.target.value)}
                    placeholder="Dimensions, power rating, rigging accessories..."
                    className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] resize-none focus:outline-hidden focus:border-[#4E458E]"
                  />
                </div>
                <div>
                  <label className="block text-[#18203B]/80 font-semibold mb-1">Photo URL (Optional)</label>
                  <input
                    type="url"
                    value={newInvImage}
                    onChange={(e) => setNewInvImage(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] font-mono focus:outline-hidden focus:border-[#4E458E]"
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#18203B]">
                  <input
                    type="checkbox"
                    checked={newInvB2bEligible}
                    onChange={(e) => setNewInvB2bEligible(e.target.checked)}
                    className="accent-[#4E458E]"
                  />
                  <span>Available for B2B Dry-Hire</span>
                </label>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddInventoryOpen(false)}
                    className="btn-effect-magnetic-outline px-4 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="tactile-pill-btn flex-1 py-2.5 font-bold cursor-pointer">
                    Save Equipment
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: ADD CLIENT REVIEW */}
      <AnimatePresence>
        {isAddTestimonialOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/35 backdrop-blur-sm overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsAddTestimonialOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full rounded-3xl p-6 sm:p-8 border border-[#5C6CA8]/25 bg-[#F9FBFF] text-[#18203B] shadow-2xl space-y-4 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#5C6CA8]/15 pb-3">
                <h3 className="text-base font-bold text-[#18203B] font-['Syne']">Add Published Client Review</h3>
                <button
                  type="button"
                  onClick={() => setIsAddTestimonialOpen(false)}
                  className="text-[#566085] hover:text-[#18203B] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddTestimonialSubmit} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Client Name *</label>
                    <input
                      type="text"
                      required
                      value={newRevAuthor}
                      onChange={(e) => setNewRevAuthor(e.target.value)}
                      placeholder="e.g. Sarah Nakato"
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Role / Title</label>
                    <input
                      type="text"
                      value={newRevRole}
                      onChange={(e) => setNewRevRole(e.target.value)}
                      placeholder="e.g. Bride / Event Coordinator"
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Event / Company</label>
                    <input
                      type="text"
                      value={newRevEvent}
                      onChange={(e) => setNewRevEvent(e.target.value)}
                      placeholder="e.g. Masaka Royal Kwanjula"
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#18203B]/80 font-semibold mb-1">Event Category</label>
                    <select
                      value={newRevType}
                      onChange={(e) => setNewRevType(e.target.value as EventType)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B]"
                    >
                      <option value="wedding">Wedding / Kwanjula</option>
                      <option value="corporate">Corporate Gala</option>
                      <option value="concert_festival">Concert / Festival</option>
                      <option value="tent_lending_b2b">B2B Equipment Hire</option>
                      <option value="private">Private Celebration</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[#18203B]/80 font-semibold mb-1">Rating</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setNewRevRating(s)}
                        className="p-1 cursor-pointer"
                      >
                        <Star className={`w-5 h-5 ${s <= newRevRating ? 'fill-[#E27B58] text-[#E27B58]' : 'text-[#5C6CA8]/25'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[#18203B]/80 font-semibold mb-1">Review Quote *</label>
                  <textarea
                    rows={3}
                    required
                    value={newRevContent}
                    onChange={(e) => setNewRevContent(e.target.value)}
                    placeholder="Client feedback quote..."
                    className="w-full px-3 py-2 rounded-xl bg-[#F4F8FE] border border-[#5C6CA8]/20 text-[#18203B] resize-none"
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#18203B]">
                  <input
                    type="checkbox"
                    checked={newRevFeatured}
                    onChange={(e) => setNewRevFeatured(e.target.checked)}
                    className="accent-[#4E458E]"
                  />
                  <span>Feature on Home Page</span>
                </label>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddTestimonialOpen(false)}
                    className="btn-effect-magnetic-outline px-4 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="tactile-pill-btn flex-1 py-2.5 font-bold cursor-pointer">
                    Publish Review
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
