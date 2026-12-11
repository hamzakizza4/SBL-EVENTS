import React, { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, MoreVertical, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'drawer' | 'footer';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
  className = '',
}) => {
  const { canInstall, isStandalone, isIOS, isAndroid, promptInstall } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Never show when already installed as PWA or running inside native Android Capacitor shell
  if (isStandalone) {
    return null;
  }

  // On desktop compact header, keep top nav airy unless browser supports prompt or user is on mobile
  if (variant === 'compact' && !canInstall && !isIOS && !isAndroid) {
    return null;
  }

  const handleClick = async () => {
    if (canInstall) {
      const result = await promptInstall();
      if (result !== 'unavailable') return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {variant === 'compact' && (
        <button
          id="pwa-install-compact-btn"
          type="button"
          onClick={handleClick}
          title="Install SBL Events App"
          className={`btn-effect-magnetic-outline inline-flex items-center gap-1.5 text-xs px-3 py-2 cursor-pointer whitespace-nowrap ${className}`}
        >
          <Download className="w-3.5 h-3.5 text-[#4E458E]" />
          <span className="hidden xl:inline">Get App</span>
        </button>
      )}

      {variant === 'drawer' && (
        <button
          id="pwa-install-drawer-btn"
          type="button"
          onClick={handleClick}
          className={`btn-effect-shimmer w-full py-3 px-4 text-xs flex items-center justify-center gap-2 cursor-pointer ${className}`}
        >
          <Smartphone className="w-4 h-4 text-[#4E458E]" />
          <span>Install SBL App on Phone</span>
        </button>
      )}

      {variant === 'footer' && (
        <button
          id="pwa-install-footer-btn"
          type="button"
          onClick={handleClick}
          className={`btn-effect-magnetic-outline px-4 py-2 inline-flex items-center gap-1.5 cursor-pointer ${className}`}
        >
          <Smartphone className="w-3.5 h-3.5 text-[#4E458E]" />
          <span>Install Mobile App</span>
        </button>
      )}

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18203B]/45 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#F9FBFF] border border-[#5C6CA8]/25 p-6 shadow-2xl text-[#18203B] space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#DCEBF9] via-[#EAE2FC] to-[#FCE4D8] border border-[#5C6CA8]/20 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5 text-[#4E458E]" />
                </div>
                <div>
                  <h3 id="pwa-guide-title" className="font-display text-lg font-bold text-[#18203B]">
                    Install SBL Events App
                  </h3>
                  <p className="text-xs text-[#566085]">
                    Fast full-screen access &amp; offline support
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install instructions"
                className="p-1.5 rounded-xl text-[#566085] hover:text-[#18203B] hover:bg-[#EBF3FC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-xs text-[#18203B] bg-[#EBF3FC]/70 border border-[#5C6CA8]/15 rounded-2xl p-4">
                <p className="font-semibold text-[#4E458E] uppercase tracking-wider text-[11px]">
                  iPhone &amp; iPad (Safari)
                </p>
                <div className="flex items-center gap-2.5">
                  <Share className="w-4 h-4 text-[#2B5C8F] shrink-0" />
                  <span>1. Tap the <strong>Share</strong> icon in your Safari toolbar.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <PlusSquare className="w-4 h-4 text-[#4E458E] shrink-0" />
                  <span>2. Scroll down and select <strong>Add to Home Screen</strong>.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#B55432] shrink-0" />
                  <span>3. Tap <strong>Add</strong> to launch SBL Events as an app.</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-[#18203B] bg-[#EBF3FC]/70 border border-[#5C6CA8]/15 rounded-2xl p-4">
                <p className="font-semibold text-[#4E458E] uppercase tracking-wider text-[11px]">
                  Android &amp; Desktop Chrome / Edge
                </p>
                <div className="flex items-center gap-2.5">
                  <MoreVertical className="w-4 h-4 text-[#2B5C8F] shrink-0" />
                  <span>1. Open your browser menu (three dots in the top corner).</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Download className="w-4 h-4 text-[#4E458E] shrink-0" />
                  <span>2. Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#B55432] shrink-0" />
                  <span>3. Confirm <strong>Install</strong> to place SBL Events on your home screen.</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="tactile-pill-btn w-full py-2.5 text-xs cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
