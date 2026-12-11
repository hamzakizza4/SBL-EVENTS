import React from 'react';
import { Database, RefreshCw } from 'lucide-react';

/**
 * Skeleton Loader for the Admin Bookings Table
 */
export const AdminBookingsTableSkeleton: React.FC<{ rowCount?: number }> = ({ rowCount = 6 }) => {
  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-2xl bg-white/90 border border-[#5C6CA8]/20 text-[#18203B] flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <RefreshCw className="w-4 h-4 text-[#4E458E] animate-spin" />
          <span className="font-semibold">Fetching latest reservations from Cloud Firestore...</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#566085]">
          <Database className="w-3.5 h-3.5 text-[#2B5C8F]" />
          <span className="hidden sm:inline font-mono">ai-studio-sblevents</span>
          <span className="inline-block w-2 h-2 rounded-full bg-[#F7B89B] animate-ping" />
        </div>
      </div>

      <div className="rounded-[24px] border border-[#5C6CA8]/20 bg-white/90 overflow-hidden text-[#18203B] shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EBF3FC] border-b border-[#5C6CA8]/15 text-[#566085] font-semibold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-4 w-10 text-center">
                  <div className="w-4 h-4 rounded bg-[#9CC8EC]/50 mx-auto" />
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
            <tbody className="divide-y divide-[#5C6CA8]/12">
              {Array.from({ length: rowCount }).map((_, idx) => (
                <tr key={idx} className="relative overflow-hidden">
                  <td className="p-4 text-center">
                    <div className="w-4 h-4 rounded bg-[#EBF3FC] animate-pulse mx-auto" />
                  </td>
                  <td className="p-4 text-center">
                    <div className="w-4 h-4 rounded bg-[#EBF3FC] animate-pulse mx-auto" />
                  </td>
                  <td className="p-4">
                    <div className="h-4 w-28 bg-[#EFEAF9] rounded animate-pulse" />
                    <div className="h-2.5 w-16 bg-[#EBF3FC] rounded animate-pulse mt-1.5" />
                  </td>
                  <td className="p-4">
                    <div className="h-4 w-36 bg-[#EFEAF9] rounded animate-pulse" />
                    <div className="flex items-center gap-2 mt-2">
                      <div className="h-3 w-20 bg-[#EBF3FC] rounded animate-pulse" />
                      <div className="h-3 w-16 bg-[#EBF3FC] rounded animate-pulse" />
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="h-4 w-32 bg-[#EBF3FC] rounded animate-pulse" />
                    <div className="flex items-center gap-1.5 mt-2">
                      <div className="h-3 w-14 bg-[#EFEAF9] rounded animate-pulse" />
                      <div className="h-3 w-12 bg-[#FCE4D8] rounded animate-pulse" />
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="h-4 w-24 bg-[#EBF3FC] rounded animate-pulse" />
                    <div className="h-3 w-28 bg-[#EFEAF9] rounded animate-pulse mt-1.5" />
                  </td>
                  <td className="p-4">
                    <div className="h-4 w-20 bg-[#FCE4D8] rounded animate-pulse" />
                  </td>
                  <td className="p-4">
                    <div className="h-6 w-20 bg-[#EFEAF9] rounded-full animate-pulse" />
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <div className="h-7 w-16 bg-[#EBF3FC] rounded-lg animate-pulse" />
                      <div className="h-7 w-7 bg-[#EFEAF9] rounded-lg animate-pulse" />
                      <div className="h-7 w-7 bg-[#FCE4D8] rounded-lg animate-pulse" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/**
 * Skeleton Loader for Dashboard Overview & Analytics (2-card rows)
 */
export const AdminAnalyticsSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="p-5 rounded-[24px] border border-[#5C6CA8]/20 bg-white/90 text-[#18203B] space-y-3 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 bg-[#EFEAF9] rounded animate-pulse" />
              <div className="w-8 h-8 rounded-xl bg-[#EBF3FC] animate-pulse" />
            </div>
            <div className="h-7 w-32 bg-[#EBF3FC] rounded animate-pulse" />
            <div className="h-3 w-40 bg-[#FCE4D8]/80 rounded animate-pulse pt-1" />
          </div>
        ))}
      </div>

      <div className="p-6 rounded-[24px] border border-[#5C6CA8]/20 bg-white/90 text-[#18203B] space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-5 w-48 bg-[#EFEAF9] rounded animate-pulse" />
          <div className="h-8 w-28 bg-[#EBF3FC] rounded-xl animate-pulse" />
        </div>
        <div className="h-64 w-full rounded-2xl bg-[#EBF3FC]/70 border border-[#5C6CA8]/15 flex items-end justify-between p-6 gap-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="w-full bg-gradient-to-t from-[#9CC8EC] via-[#C3B4EE] to-[#F7B89B] rounded-t-lg animate-pulse"
              style={{ height: `${30 + ((i * 12) % 65)}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * Skeleton Loader for Payment Reminders / Financial section (2-card rows)
 */
export const AdminPaymentsSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="p-5 rounded-2xl border border-[#5C6CA8]/20 bg-white/90 space-y-2">
            <div className="h-3 w-28 bg-[#EFEAF9] rounded animate-pulse" />
            <div className="h-6 w-36 bg-[#EBF3FC] rounded animate-pulse" />
          </div>
        ))}
      </div>
      <div className="p-6 rounded-[24px] border border-[#5C6CA8]/20 bg-white/90 space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="h-14 rounded-xl bg-[#EBF3FC]/70 border border-[#5C6CA8]/15 animate-pulse" />
        ))}
      </div>
    </div>
  );
};
