import React from 'react';
import { MessageCircle } from 'lucide-react';
import { COMPANY_CONTACT_INFO } from '../data/mockData';
import { HoldToActionButton } from './HoldToActionButton';

export const FloatingWhatsAppButton: React.FC = () => {
  return (
    <aside
      aria-label="Direct WhatsApp Contact"
      className="fixed bottom-[calc(4.9rem+env(safe-area-inset-bottom,0px))] lg:bottom-6 right-3 sm:right-6 z-30 pointer-events-auto"
    >
      <HoldToActionButton
        id="floating-whatsapp-btn"
        variant="whatsapp"
        label="Hold WhatsApp"
        sublabel={COMPANY_CONTACT_INFO.phone}
        holdingLabel="Opening"
        href={COMPANY_CONTACT_INFO.whatsappUrl}
        external
        compact
        size="sm"
        className="backdrop-blur-md shadow-[0_14px_34px_-12px_rgba(30,107,82,0.35)]"
        icon={
          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#273668] via-[#4E458E] to-[#1E6B52] text-white flex items-center justify-center shrink-0 shadow-sm">
            <MessageCircle className="w-3.5 h-3.5" />
          </span>
        }
        title="Press and hold to open SBL Events Lwengo on WhatsApp (0752420911)"
      />
    </aside>
  );
};
