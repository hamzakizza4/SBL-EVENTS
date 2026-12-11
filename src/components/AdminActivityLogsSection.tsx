import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  History,
  Search,
  Calendar,
  UserCheck,
  Sliders,
  Clock,
  RefreshCw,
  Download,
  Trash2,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  Sparkles,
  ArrowRight,
  Database,
  Info,
  Boxes,
  Layers,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { ActivityLogCategory } from '../types';
import { useApp } from '../context/AppContext';
import { HoldToDeleteButton } from './HoldToDeleteButton';

interface AdminActivityLogsSectionProps {
  onNavigateToBooking?: (referenceNumber: string) => void;
  onNavigateToSettings?: () => void;
}

export const AdminActivityLogsSection: React.FC<AdminActivityLogsSectionProps> = ({
  onNavigateToBooking,
}) => {
  const {
    activityLogs,
    isActivityLogsLoading,
    refreshActivityLogs,
    logActivity,
    deleteActivityLog,
    clearAllActivityLogs,
    currentAdminUser,
    showToast,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<ActivityLogCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState<'all' | 'today' | '7days' | '30days'>('all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const filteredLogs = useMemo(() => {
    let result = [...activityLogs];

    if (categoryFilter !== 'all') {
      result = result.filter((log) => log.category === categoryFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((log) => {
        const titleMatch = log.title?.toLowerCase().includes(q);
        const descMatch = log.description?.toLowerCase().includes(q);
        const userMatch = log.performedBy?.name?.toLowerCase().includes(q) || log.performedBy?.userId?.toLowerCase().includes(q);
        const actionMatch = log.action?.toLowerCase().includes(q);
        const refMatch = log.metadata?.referenceNumber?.toLowerCase().includes(q);
        const clientMatch = log.metadata?.clientName?.toLowerCase().includes(q);
        return titleMatch || descMatch || userMatch || actionMatch || refMatch || clientMatch;
      });
    }

    if (timeFilter !== 'all') {
      const now = new Date().getTime();
      const oneDay = 24 * 60 * 60 * 1000;
      result = result.filter((log) => {
        const logTime = new Date(log.timestamp).getTime();
        if (timeFilter === 'today') return now - logTime <= oneDay;
        if (timeFilter === '7days') return now - logTime <= 7 * oneDay;
        if (timeFilter === '30days') return now - logTime <= 30 * oneDay;
        return true;
      });
    }

    result.sort((a, b) => {
      const timeA = new Date(a.timestamp).getTime();
      const timeB = new Date(b.timestamp).getTime();
      return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
    });

    return result;
  }, [activityLogs, categoryFilter, searchQuery, timeFilter, sortOrder]);

  const stats = useMemo(() => {
    const total = activityLogs.length;
    const bookings = activityLogs.filter((l) => l.category === 'booking_change').length;
    const deletions = activityLogs.filter((l) => l.category === 'deletion').length;
    const adminActions = activityLogs.filter((l) => l.category === 'admin_action').length;
    const inventory = activityLogs.filter((l) => l.category === 'inventory_change').length;
    const services = activityLogs.filter((l) => l.category === 'service_change').length;
    const logins = activityLogs.filter((l) => l.category === 'user_login').length;
    const settings = activityLogs.filter((l) => l.category === 'settings_update').length;
    return { total, bookings, deletions, adminActions, inventory, services, logins, settings };
  }, [activityLogs]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshActivityLogs();
    setIsRefreshing(false);
    showToast('Activity Logs Refreshed', 'Latest audit entries synced from Cloud Firestore.', 'info');
  };

  const handleExportCSV = () => {
    if (filteredLogs.length === 0) {
      showToast('No Data', 'There are no logs to export with current filters.', 'warning');
      return;
    }

    const headers = ['ID', 'Timestamp', 'Category', 'Action', 'Title', 'Description', 'Actor User ID', 'Actor Name', 'Actor Role', 'Reference Number', 'Client Name'];
    const rows = filteredLogs.map((log) => [
      log.id,
      `"${log.timestamp}"`,
      `"${log.category}"`,
      `"${log.action}"`,
      `"${(log.title || '').replace(/"/g, '""')}"`,
      `"${(log.description || '').replace(/"/g, '""')}"`,
      `"${(log.performedBy?.userId || '').replace(/"/g, '""')}"`,
      `"${(log.performedBy?.name || '').replace(/"/g, '""')}"`,
      `"${(log.performedBy?.role || '').replace(/"/g, '""')}"`,
      `"${(log.metadata?.referenceNumber || '').replace(/"/g, '""')}"`,
      `"${(log.metadata?.clientName || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sbl-activity-logs-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Logs Exported', `Exported ${filteredLogs.length} audit log entries as CSV.`, 'success');
  };

  const handleExportJSON = () => {
    if (filteredLogs.length === 0) {
      showToast('No Data', 'There are no logs to export with current filters.', 'warning');
      return;
    }
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `sbl-activity-logs-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Logs Exported', `Exported ${filteredLogs.length} audit log entries as JSON.`, 'success');
  };

  const formatTimeAgo = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffSecs = Math.floor(diffMs / 1000);
      const diffMins = Math.floor(diffSecs / 60);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffSecs < 60) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return timestamp;
    }
  };

  const getCategoryMeta = (category: ActivityLogCategory) => {
    switch (category) {
      case 'deletion':
        return {
          icon: <Trash2 className="w-3.5 h-3.5 text-[#B55432]" />,
          label: 'Deletion',
          color: 'text-[#B55432]',
        };
      case 'admin_action':
        return {
          icon: <ShieldCheck className="w-3.5 h-3.5 text-[#4E458E]" />,
          label: 'Admin & Security',
          color: 'text-[#4E458E]',
        };
      case 'booking_change':
        return {
          icon: <Calendar className="w-3.5 h-3.5 text-[#2B5C8F]" />,
          label: 'Booking Change',
          color: 'text-[#2B5C8F]',
        };
      case 'inventory_change':
        return {
          icon: <Boxes className="w-3.5 h-3.5 text-[#4E458E]" />,
          label: 'Inventory Edit',
          color: 'text-[#4E458E]',
        };
      case 'service_change':
        return {
          icon: <Layers className="w-3.5 h-3.5 text-[#2B5C8F]" />,
          label: 'Services & Media',
          color: 'text-[#2B5C8F]',
        };
      case 'user_login':
        return {
          icon: <UserCheck className="w-3.5 h-3.5 text-[#2B5C8F]" />,
          label: 'User Login',
          color: 'text-[#2B5C8F]',
        };
      case 'settings_update':
        return {
          icon: <Sliders className="w-3.5 h-3.5 text-[#B55432]" />,
          label: 'Settings Update',
          color: 'text-[#B55432]',
        };
      default:
        return {
          icon: <Info className="w-3.5 h-3.5 text-[#566085]" />,
          label: 'General Activity',
          color: 'text-[#566085]',
        };
    }
  };

  return (
    <div id="admin-activity-logs-section" className="space-y-6">
      {/* SECTION HEADER */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/20 shadow-[0_18px_40px_-24px_rgba(56,72,128,0.24)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-bold text-[#18203B] font-['Syne'] flex items-center gap-2.5">
              <History className="w-6 h-6 text-[#4E458E]" />
              <span>Admin Activity Log &amp; Audit</span>
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B5C8F]">
              <Database className="w-3.5 h-3.5" />
              <span>Cloud Firestore Live Sync</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#566085] max-w-2xl">
            Accountability audit trail tracking critical edits, record deletions, administrative actions, staff logins, and security updates with timestamps and user details.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="btn-effect-glass-3d px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            title="Refresh logs from Firestore"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#4E458E]' : 'text-[#2B5C8F]'}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="btn-effect-shimmer px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            title="Download CSV report"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            className="btn-effect-magnetic-outline px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            title="Download JSON audit file"
          >
            <Download className="w-3.5 h-3.5 text-[#4E458E]" />
            <span>JSON</span>
          </button>

          {currentAdminUser?.isMajorAdmin && (
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="btn-effect-peach px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ml-auto lg:ml-0 whitespace-nowrap shrink-0"
              title="Purge audit logs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Purge Logs</span>
            </button>
          )}
        </div>
      </div>

      {/* STATS OVERVIEW CARDS (2-at-a-time) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          onClick={() => setCategoryFilter('all')}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            categoryFilter === 'all'
              ? 'bg-gradient-to-br from-[#DCEBF9] to-[#EAE3FA] text-[#18203B] border-[#4E458E]/40 shadow-[0_14px_30px_-18px_rgba(78,69,142,0.3)]'
              : 'bg-[#F9FBFF] text-[#18203B] border-[#5C6CA8]/20 hover:border-[#4E458E]/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-[#566085]">Total Audit Logs</span>
            <History className="w-4 h-4 text-[#4E458E]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums">{stats.total}</span>
            <span className="text-xs text-[#566085]">Events tracked</span>
          </div>
        </div>

        <div
          onClick={() => setCategoryFilter('deletion')}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            categoryFilter === 'deletion'
              ? 'bg-[#FCE4D8] text-[#18203B] border-[#D96D4B]/45 shadow-[0_14px_30px_-18px_rgba(181,84,50,0.28)]'
              : 'bg-[#F9FBFF] text-[#18203B] border-[#5C6CA8]/20 hover:border-[#D96D4B]/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-[#566085]">Critical Deletions</span>
            <Trash2 className="w-4 h-4 text-[#B55432]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums">{stats.deletions}</span>
            <span className="text-xs text-[#B55432]">Records removed</span>
          </div>
        </div>

        <div
          onClick={() => setCategoryFilter('admin_action')}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            categoryFilter === 'admin_action'
              ? 'bg-[#EFEAF9] text-[#18203B] border-[#4E458E]/45 shadow-[0_14px_30px_-18px_rgba(78,69,142,0.28)]'
              : 'bg-[#F9FBFF] text-[#18203B] border-[#5C6CA8]/20 hover:border-[#4E458E]/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-[#566085]">Admin &amp; Security</span>
            <KeyRound className="w-4 h-4 text-[#4E458E]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums">{stats.adminActions}</span>
            <span className="text-xs text-[#566085]">Staff &amp; password updates</span>
          </div>
        </div>

        <div
          onClick={() => setCategoryFilter('booking_change')}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            categoryFilter === 'booking_change'
              ? 'bg-[#EBF3FC] text-[#18203B] border-[#2B5C8F]/45 shadow-[0_14px_30px_-18px_rgba(43,92,143,0.28)]'
              : 'bg-[#F9FBFF] text-[#18203B] border-[#5C6CA8]/20 hover:border-[#2B5C8F]/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-[#566085]">Booking Changes</span>
            <Calendar className="w-4 h-4 text-[#2B5C8F]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums">{stats.bookings}</span>
            <span className="text-xs text-[#566085]">Revisions &amp; payments</span>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/20 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 no-scrollbar">
            {[
              { id: 'all', label: 'All Categories', count: stats.total },
              { id: 'deletion', label: 'Deletions', count: stats.deletions },
              { id: 'admin_action', label: 'Admin & Security', count: stats.adminActions },
              { id: 'booking_change', label: 'Booking Changes', count: stats.bookings },
              { id: 'inventory_change', label: 'Inventory Edits', count: stats.inventory },
              { id: 'service_change', label: 'Services & Media', count: stats.services },
              { id: 'user_login', label: 'User Logins', count: stats.logins },
              { id: 'settings_update', label: 'Settings Updates', count: stats.settings },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id as ActivityLogCategory | 'all')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer border ${
                  categoryFilter === cat.id
                    ? 'bg-[#273668] text-white border-[#273668] shadow-sm'
                    : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                }`}
              >
                <span>{cat.label}</span>
                <span className="font-mono tabular-nums text-[10px] opacity-80">{cat.count}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0">
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value as 'all' | 'today' | '7days' | '30days')}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-xs text-[#18203B] font-semibold focus:outline-none focus:border-[#4E458E] cursor-pointer"
            >
              <option value="all">All Time</option>
              <option value="today">Today Only</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>

            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
              className="btn-effect-magnetic-outline px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              title={`Sort ${sortOrder === 'desc' ? 'Oldest First' : 'Newest First'}`}
            >
              <Clock className="w-3.5 h-3.5 text-[#4E458E]" />
              <span>{sortOrder === 'desc' ? 'Newest' : 'Oldest'}</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4E458E]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by client name, booking reference #, admin user ID, action keyword, or venue..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-[#5C6CA8]/22 text-xs sm:text-sm text-[#18203B] placeholder:text-[#566085]/65 focus:outline-none focus:border-[#4E458E] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#566085] hover:text-[#18203B] text-xs p-1 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ACTIVITY LOGS LIST */}
      <div className="space-y-3">
        {isActivityLogsLoading ? (
          <div className="p-8 text-center space-y-4 rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/20">
            <RefreshCw className="w-8 h-8 text-[#4E458E] animate-spin mx-auto" />
            <p className="text-sm text-[#566085] font-medium">Streaming latest activity logs from Cloud Firestore...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/20 space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#EFEAF9] flex items-center justify-center mx-auto text-[#4E458E]">
              <History className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#18203B]">No activity logs found</h3>
            <p className="text-xs sm:text-sm text-[#566085] max-w-md mx-auto">
              {searchQuery || categoryFilter !== 'all' || timeFilter !== 'all'
                ? 'Try adjusting or clearing your search keywords and category filters.'
                : 'No audit records have been generated yet. Actions in the portal will automatically record here.'}
            </p>
            {(searchQuery || categoryFilter !== 'all' || timeFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                  setTimeFilter('all');
                }}
                className="mt-2 px-5 py-2 tactile-pill-btn text-xs cursor-pointer whitespace-nowrap"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredLogs.map((log) => {
              const meta = getCategoryMeta(log.category);
              const isExpanded = expandedLogId === log.id;
              const hasMetadata = log.metadata && Object.keys(log.metadata).length > 0;

              return (
                <div
                  key={log.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                    isExpanded
                      ? 'bg-white border-[#4E458E]/40 shadow-[0_14px_30px_-18px_rgba(78,69,142,0.28)]'
                      : 'bg-[#F9FBFF] border-[#5C6CA8]/18 hover:border-[#4E458E]/35'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#566085] flex-wrap">
                        <span className={`inline-flex items-center gap-1 font-semibold ${meta.color}`}>
                          {meta.icon}
                          <span>{meta.label}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] text-[#4E458E] font-medium">
                          {log.action}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 text-[#2B5C8F]" />
                          <strong className="text-[#18203B]">{log.performedBy?.name || 'System'}</strong>
                          {log.performedBy?.userId && (
                            <span className="font-mono text-[11px] text-[#566085]">
                              ({log.performedBy.userId})
                            </span>
                          )}
                          {log.performedBy?.role && (
                            <span className="text-[#566085]">· {log.performedBy.role}</span>
                          )}
                        </span>
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-[#18203B] tracking-tight">
                        {log.title}
                      </h4>

                      <p className="text-xs text-[#566085] line-clamp-2">
                        {log.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <div className="text-right tabular-nums">
                        <span className="text-xs font-bold text-[#4E458E] block font-mono">
                          {formatTimeAgo(log.timestamp)}
                        </span>
                        <span className="text-[11px] text-[#566085] block font-mono">
                          {new Date(log.timestamp).toLocaleString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                      </div>

                      {hasMetadata && (
                        <button
                          type="button"
                          onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                          className="p-2 rounded-xl bg-[#EBF3FC] hover:bg-[#DCEBF9] text-[#2B5C8F] transition-colors cursor-pointer"
                          title={isExpanded ? 'Collapse details' : 'Inspect event details & payload'}
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      )}

                      {currentAdminUser?.isMajorAdmin && (
                        <HoldToDeleteButton
                          onConfirmDelete={() => deleteActivityLog(log.id)}
                          compact
                          variant="subtle"
                          holdDurationMs={900}
                          idleLabel="Hold"
                          holdingLabel="Del"
                          title="Hold briefly to delete this audit entry"
                        />
                      )}
                    </div>
                  </div>

                  <AnimatePresence>
                    {isExpanded && hasMetadata && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="mt-4 pt-3.5 border-t border-[#5C6CA8]/14 space-y-3"
                      >
                        {/* 2-at-a-time metadata grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          {log.metadata?.referenceNumber && (
                            <div className="p-3 rounded-xl bg-[#F4F8FE]">
                              <span className="text-[11px] text-[#566085] block font-semibold">Booking Reference</span>
                              <div className="flex items-center justify-between gap-2 mt-0.5">
                                <span className="font-mono font-bold text-[#4E458E] tabular-nums">
                                  #{log.metadata.referenceNumber}
                                </span>
                                {onNavigateToBooking && (
                                  <button
                                    type="button"
                                    onClick={() => onNavigateToBooking(log.metadata?.referenceNumber!)}
                                    className="text-xs text-[#2B5C8F] hover:text-[#18203B] flex items-center gap-0.5 underline cursor-pointer whitespace-nowrap"
                                  >
                                    <span>Jump to Booking</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          )}

                          {log.metadata?.clientName && (
                            <div className="p-3 rounded-xl bg-[#F4F8FE]">
                              <span className="text-[11px] text-[#566085] block font-semibold">Client Name</span>
                              <span className="font-bold text-[#18203B] mt-0.5 block">
                                {log.metadata.clientName}
                              </span>
                            </div>
                          )}

                          {log.metadata?.oldValue !== undefined && log.metadata?.newValue !== undefined && (
                            <div className="p-3 rounded-xl bg-[#F4F8FE]">
                              <span className="text-[11px] text-[#566085] block font-semibold">Status Revision</span>
                              <div className="flex items-center gap-1.5 mt-0.5 font-mono text-xs">
                                <span className="text-[#566085] line-through">{String(log.metadata.oldValue)}</span>
                                <span className="text-[#566085]">→</span>
                                <span className="text-[#2B5C8F] font-bold">{String(log.metadata.newValue)}</span>
                              </div>
                            </div>
                          )}

                          {log.metadata?.ipOrLocation && (
                            <div className="p-3 rounded-xl bg-[#F4F8FE]">
                              <span className="text-[11px] text-[#566085] block font-semibold">Terminal / Location</span>
                              <span className="text-[#18203B] mt-0.5 block font-medium">
                                {log.metadata.ipOrLocation}
                              </span>
                            </div>
                          )}

                          {log.metadata?.venue && (
                            <div className="p-3 rounded-xl bg-[#F4F8FE]">
                              <span className="text-[11px] text-[#566085] block font-semibold">Venue Location</span>
                              <span className="text-[#18203B] mt-0.5 block font-medium truncate">
                                {log.metadata.venue}
                              </span>
                            </div>
                          )}

                          {log.metadata?.settingKey && (
                            <div className="p-3 rounded-xl bg-[#F4F8FE]">
                              <span className="text-[11px] text-[#566085] block font-semibold">Modified Parameter</span>
                              <span className="text-[#4E458E] font-mono mt-0.5 block">
                                {log.metadata.settingKey}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="p-3 rounded-xl bg-[#EFEAF9]/60 text-xs font-mono text-[#18203B] overflow-x-auto">
                          <span className="text-[11px] text-[#566085] block mb-1 font-sans font-semibold">Raw Audit Payload</span>
                          <pre>{JSON.stringify(log.metadata, null, 2)}</pre>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CLEAR AUDIT CONFIRMATION MODAL */}
      <AnimatePresence>
        {showClearConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18203B]/45 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md p-6 rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/25 text-[#18203B] shadow-[0_32px_80px_-20px_rgba(24,32,59,0.35)] space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FCE4D8] flex items-center justify-center text-[#B55432] shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#18203B] font-['Syne']">Purge Audit Log Trail?</h3>
                  <p className="text-xs text-[#566085]">This permanent action requires press-and-hold confirmation.</p>
                </div>
              </div>

              <p className="text-xs text-[#566085] leading-relaxed">
                You are about to delete all <strong className="text-[#18203B] tabular-nums">{activityLogs.length} activity audit log records</strong> from Cloud Firestore. This clears history for all administrators.
              </p>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="btn-effect-magnetic-outline px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <HoldToDeleteButton
                  onConfirmDelete={async () => {
                    await clearAllActivityLogs();
                    setShowClearConfirm(false);
                    showToast('Logs Purged', 'All activity audit logs deleted from Firestore.', 'info');
                  }}
                  holdDurationMs={1300}
                  idleLabel="Hold to Purge All Logs"
                  holdingLabel="Purging"
                  variant="danger"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
