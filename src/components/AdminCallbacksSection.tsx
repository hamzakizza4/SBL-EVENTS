import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  PhoneCall,
  Clock,
  Search,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { HoldToDeleteButton } from './HoldToDeleteButton';

export const AdminCallbacksSection: React.FC = () => {
  const { callbackRequests, updateCallbackStatus, deleteCallbackRequest } = useApp();
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCallbacks = callbackRequests.filter((cb) => {
    const matchesStatus = filterStatus === 'all' || cb.status === filterStatus;
    const matchesSearch =
      cb.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cb.phone.includes(searchQuery) ||
      (cb.eventInterest && cb.eventInterest.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (cb.notes && cb.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const pendingCount = callbackRequests.filter((cb) => cb.status === 'pending').length;
  const calledCount = callbackRequests.filter((cb) => cb.status === 'called').length;
  const convertedCount = callbackRequests.filter((cb) => cb.status === 'converted').length;

  const getWhatsAppLink = (phone: string, clientName: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    let formattedPhone = cleanPhone;
    if (cleanPhone.startsWith('0')) {
      formattedPhone = '256' + cleanPhone.substring(1);
    } else if (!cleanPhone.startsWith('256') && cleanPhone.length === 9) {
      formattedPhone = '256' + cleanPhone;
    }
    const text = encodeURIComponent(
      `Hello ${clientName}, this is the production team at SBL Events in Lwengo following up on your callback request. How can we assist you with your upcoming event?`
    );
    return `https://wa.me/${formattedPhone}?text=${text}`;
  };

  return (
    <div id="admin-callbacks-section" className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-[0_18px_40px_-24px_rgba(56,72,128,0.24)]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4E458E]">
            <PhoneCall className="w-4 h-4" />
            <span>Live Dispatch Callback Queue</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em]">
            Client Callback Requests
          </h2>
          <p className="text-xs text-[#566085] max-w-2xl">
            Inquiries and callback requests submitted from the website are queued here for immediate dispatch and WhatsApp outreach from Lwengo headquarters.
          </p>
        </div>

        {/* Summary Counters */}
        <div className="flex items-center gap-4 bg-[#F4F8FE] text-[#18203B] px-5 py-3 rounded-2xl shrink-0 tabular-nums">
          <div className="text-center">
            <span className="text-[11px] text-[#566085] font-semibold block">Pending</span>
            <span className="text-lg font-bold text-[#B55432] font-mono">{pendingCount}</span>
          </div>
          <div className="w-px h-8 bg-[#5C6CA8]/18" />
          <div className="text-center">
            <span className="text-[11px] text-[#566085] font-semibold block">Called</span>
            <span className="text-lg font-bold text-[#4E458E] font-mono">{calledCount}</span>
          </div>
          <div className="w-px h-8 bg-[#5C6CA8]/18" />
          <div className="text-center">
            <span className="text-[11px] text-[#566085] font-semibold block">Converted</span>
            <span className="text-lg font-bold text-[#2B5C8F] font-mono">{convertedCount}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#F9FBFF] p-4 rounded-2xl border border-[#5C6CA8]/20">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#4E458E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="admin-callback-search"
            type="text"
            placeholder="Search by client, phone, notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-[#5C6CA8]/22 rounded-xl text-xs text-[#18203B] placeholder-[#566085]/60 focus:outline-none focus:border-[#4E458E]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: `All (${callbackRequests.length})` },
            { id: 'pending', label: `Pending (${pendingCount})` },
            { id: 'called', label: `Called (${calledCount})` },
            { id: 'converted', label: `Converted (${convertedCount})` },
            { id: 'dismissed', label: 'Dismissed' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterStatus(f.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all border cursor-pointer tabular-nums ${
                filterStatus === f.id
                  ? 'bg-[#273668] text-white border-[#273668]'
                  : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Callbacks List (Strict 2-at-a-time Grid) */}
      {filteredCallbacks.length === 0 ? (
        <div className="text-center p-12 rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/20 text-[#566085] space-y-3">
          <PhoneCall className="w-12 h-12 text-[#4E458E] mx-auto opacity-80" />
          <h3 className="text-base font-bold text-[#18203B]">No Callback Requests Found</h3>
          <p className="text-xs text-[#566085]">
            {searchQuery ? 'No requests match your search criteria.' : 'The dispatch queue is currently clear.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCallbacks.map((cb) => {
            const isPending = cb.status === 'pending';
            const isConverted = cb.status === 'converted';
            const isCalled = cb.status === 'called';

            return (
              <div
                key={cb.id}
                className={`rounded-3xl p-5 border flex flex-col justify-between space-y-4 transition-all ${
                  isPending
                    ? 'bg-[#F9FBFF] border-[#F5A989]/70 shadow-[0_14px_32px_-22px_rgba(181,84,50,0.22)]'
                    : isConverted
                    ? 'bg-[#F9FBFF] border-[#7BAEE2]/60 shadow-[0_14px_32px_-22px_rgba(43,92,143,0.22)]'
                    : 'bg-[#F9FBFF] border-[#5C6CA8]/20'
                }`}
              >
                <div className="space-y-3">
                  {/* Status & Timestamp */}
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span
                      className={`font-bold uppercase tracking-wider text-[11px] ${
                        isPending
                          ? 'text-[#B55432]'
                          : isConverted
                          ? 'text-[#2B5C8F]'
                          : isCalled
                          ? 'text-[#4E458E]'
                          : 'text-[#566085]'
                      }`}
                    >
                      {cb.status}
                    </span>
                    <span className="text-[11px] text-[#566085] flex items-center gap-1 font-mono tabular-nums">
                      <Clock className="w-3 h-3" />
                      {cb.createdAt}
                    </span>
                  </div>

                  {/* Client Info */}
                  <div>
                    <h3 className="font-bold text-base text-[#18203B]">{cb.clientName}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Phone className="w-3.5 h-3.5 text-[#2B5C8F]" />
                      <a
                        href={`tel:${cb.phone}`}
                        className="text-xs text-[#2B5C8F] font-mono tabular-nums font-bold hover:underline"
                      >
                        {cb.phone}
                      </a>
                    </div>
                  </div>

                  {cb.eventInterest && (
                    <div className="text-xs bg-[#F4F8FE] p-3 rounded-xl text-[#18203B]">
                      <span className="text-[11px] text-[#566085] block font-semibold">Interest</span>
                      {cb.eventInterest}
                    </div>
                  )}

                  {cb.preferredTime && (
                    <p className="text-xs text-[#566085]">
                      <strong className="text-[#18203B]">Preferred Time:</strong> {cb.preferredTime}
                    </p>
                  )}

                  {cb.notes && (
                    <p className="text-xs text-[#566085] italic bg-[#EFEAF9]/60 p-3 rounded-xl">
                      "{cb.notes}"
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-[#5C6CA8]/14 space-y-2.5">
                  <a
                    href={getWhatsAppLink(cb.phone, cb.clientName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 btn-effect-bloom text-xs flex items-center justify-center gap-1.5 whitespace-nowrap"
                    title="Open WhatsApp chat with client"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Open WhatsApp Chat</span>
                  </a>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateCallbackStatus(cb.id, 'called')}
                      className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                        cb.status === 'called'
                          ? 'bg-[#4E458E] text-white border-[#4E458E]'
                          : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                      }`}
                    >
                      Called
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCallbackStatus(cb.id, 'converted')}
                      className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                        cb.status === 'converted'
                          ? 'bg-[#2B5C8F] text-white border-[#2B5C8F]'
                          : 'bg-[#F4F8FE] text-[#566085] border-[#5C6CA8]/18 hover:text-[#18203B]'
                      }`}
                    >
                      Booked
                    </button>
                    <HoldToDeleteButton
                      onConfirmDelete={() => deleteCallbackRequest(cb.id)}
                      compact
                      variant="danger"
                      idleLabel="Hold"
                      holdingLabel="Del"
                      title="Press and hold to delete callback request"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
