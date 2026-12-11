import React from 'react';
import { MessageCircle } from 'lucide-react';
import { COMPANY_CONTACT_INFO } from '../data/mockData';

export const FloatingWhatsAppButton: React.FC = () => {
  return (
    <aside
      aria-label="Direct WhatsApp Contact"
      className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] lg:bottom-6 right-4 sm:right-6 z-40 pointer-events-auto"
    >
      <a
        id="floating-whatsapp-btn"
        href={COMPANY_CONTACT_INFO.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-effect-glass-3d group flex items-center gap-2.5 px-4 py-2 text-[#18203B] cursor-pointer"
        title="Chat directly with SBL Events Lwengo on WhatsApp (0752420911)"
      >
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#273668] via-[#4E458E] to-[#C45E37] text-white flex items-center justify-center shrink-0 shadow-sm">
          <MessageCircle className="w-4 h-4" />
        </div>

        <div className="flex flex-col text-left pr-1">
          <span className="text-[10px] text-[#566085] uppercase tracking-wider leading-none font-semibold">
            WhatsApp
          </span>
          <span className="text-xs font-mono font-semibold text-[#18203B] mt-0.5">
            {COMPANY_CONTACT_INFO.phone}
          </span>
        </div>
      </a>
    </aside>
  );
};
