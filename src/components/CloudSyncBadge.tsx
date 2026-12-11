import React from 'react';
import { useAdminContentSync } from '../context/AdminContentSyncContext';
import { CloudCheck, CloudOff, RefreshCw, AlertTriangle } from 'lucide-react';

interface CloudSyncBadgeProps {
  compact?: boolean;
  className?: string;
  showRefreshButton?: boolean;
}

export const CloudSyncBadge: React.FC<CloudSyncBadgeProps> = ({
  compact = false,
  className = '',
  showRefreshButton = true,
}) => {
  const {
    syncStatus,
    isSyncing,
    lastSyncedAt,
    syncError,
    pendingSyncCount,
    forceRefreshFromCloud,
  } = useAdminContentSync();

  const formatLastSync = (date: Date | null) => {
    if (!date) return 'Connected';
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 10) return 'Just now';
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (compact) {
    return (
      <div
        id="cloud-sync-badge-compact"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all border ${
          syncStatus === 'error'
            ? 'bg-[#FDF0EB] text-[#B83B28] border-[#E89B82]'
            : 'bg-white/90 text-[#18203B] border-[#5C6CA8]/20'
        } ${className}`}
        title={syncError || `Cloud Firestore status: ${syncStatus}. All edits persist globally.`}
      >
        {syncStatus === 'syncing' ? (
          <RefreshCw className="w-3 h-3 animate-spin text-[#4E458E]" />
        ) : syncStatus === 'offline' ? (
          <CloudOff className="w-3 h-3 text-[#566085]" />
        ) : syncStatus === 'error' ? (
          <AlertTriangle className="w-3 h-3 text-[#B83B28]" />
        ) : (
          <CloudCheck className="w-3 h-3 text-[#2B5C8F]" />
        )}
        <span>
          {syncStatus === 'syncing'
            ? 'Syncing...'
            : syncStatus === 'offline'
            ? pendingSyncCount > 0 ? `Queued (${pendingSyncCount})` : 'Offline'
            : syncStatus === 'error'
            ? 'Sync Notice'
            : 'Live Synced'}
        </span>
      </div>
    );
  }

  return (
    <div
      id="cloud-sync-badge-full"
      className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border transition-all bg-white/90 border-[#5C6CA8]/20 text-[#18203B] ${className}`}
    >
      <div className="relative flex items-center justify-center">
        {syncStatus === 'syncing' ? (
          <RefreshCw className="w-4 h-4 animate-spin text-[#4E458E]" />
        ) : syncStatus === 'offline' ? (
          <CloudOff className="w-4 h-4 text-[#566085]" />
        ) : syncStatus === 'error' ? (
          <AlertTriangle className="w-4 h-4 text-[#B83B28]" />
        ) : (
          <CloudCheck className="w-4 h-4 text-[#2B5C8F]" />
        )}
      </div>

      <div className="flex flex-col text-left">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#18203B]">
            {syncStatus === 'syncing'
              ? 'Saving to Cloud Firestore'
              : syncStatus === 'offline'
              ? 'Local Mode (Auto-Syncs Online)'
              : syncStatus === 'error'
              ? 'Sync Attention'
              : 'Cloud Firestore Live'}
          </span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#EFEAF9] border border-[#C3B4EE] font-mono text-[#4E458E]">
            Realtime
          </span>
        </div>
        <p className="text-[11px] text-[#566085]">
          {syncStatus === 'syncing'
            ? 'Propagating edits to all visitors...'
            : syncStatus === 'offline'
            ? pendingSyncCount > 0 ? `${pendingSyncCount} edits queued for cloud push` : 'Edits safely saved locally'
            : `All services & gallery edits synced (${formatLastSync(lastSyncedAt)})`}
        </p>
      </div>

      {showRefreshButton && (
        <button
          id="btn-cloud-sync-refresh"
          type="button"
          onClick={() => forceRefreshFromCloud()}
          disabled={isSyncing}
          className="btn-effect-glass-3d ml-1 p-1.5 text-[#4E458E] disabled:opacity-50 cursor-pointer"
          title="Force refresh data from Firestore database"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
        </button>
      )}
    </div>
  );
};

export default CloudSyncBadge;
