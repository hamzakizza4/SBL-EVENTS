import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <aside
      role="status"
      aria-live="polite"
      className="relative z-30 mt-[calc(66px+env(safe-area-inset-top,0px))] sm:mt-[calc(72px+env(safe-area-inset-top,0px))] bg-[#FCE4D8] border-b border-[#B55432]/25 text-[#18203B]"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-2 flex items-center justify-center gap-2 text-xs font-medium text-[#7C351E]">
        <WifiOff className="w-3.5 h-3.5 text-[#B55432] shrink-0" />
        <span>
          You are offline — showing saved SBL catalog &amp; schedule. New bookings will sync when reconnected.
        </span>
      </div>
    </aside>
  );
};
