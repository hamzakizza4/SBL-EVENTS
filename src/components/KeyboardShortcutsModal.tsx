import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { APP_ENV } from '../config/env';
import { Keyboard, X } from 'lucide-react';

interface ShortcutGroup {
  title: string;
  shortcuts: {
    keys: string[];
    description: string;
  }[];
}

export const KeyboardShortcutsModal: React.FC = () => {
  const { isShortcutsOpen, closeShortcuts } = useApp();

  if (!isShortcutsOpen) return null;

  const shortcutGroups: ShortcutGroup[] = [
    {
      title: 'Global Accessibility & Navigation',
      shortcuts: [
        { keys: ['Ctrl', 'K'], description: 'Open global search palette across services & gallery' },
        { keys: ['Cmd', 'K'], description: 'Open search on macOS' },
        { keys: ['Esc'], description: 'Close any active modal, dialog, or drawer' },
        { keys: ['?'], description: 'Open / close this keyboard shortcuts guide' },
      ],
    },
    {
      title: 'Quick Page Shortcuts (Press keys sequentially)',
      shortcuts: [
        { keys: ['G', 'H'], description: 'Go to Home page' },
        { keys: ['G', 'G'], description: 'Go to Events Done (Gallery)' },
        { keys: ['G', 'S'], description: 'Go to Availability & Stock Calendar' },
        { keys: ['G', 'C'], description: 'Go to Book & Contact view' },
        { keys: ['G', 'A'], description: 'Go to Admin & Employee Portal' },
      ],
    },
    {
      title: 'Instant Actions',
      shortcuts: [
        { keys: ['B'], description: 'Open Instant Event Booking Wizard' },
        { keys: ['/'], description: 'Focus search input bar directly' },
      ],
    },
  ];

  return (
    <AnimatePresence>
      <div
        id="keyboard-shortcuts-modal-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#18203B]/45 backdrop-blur-md"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeShortcuts();
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="relative max-w-xl w-full rounded-3xl overflow-hidden border border-[#5C6CA8]/22 bg-[#F9FBFF] text-[#18203B] shadow-[0_32px_90px_rgba(36,52,102,0.28)] flex flex-col max-h-[85vh]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-4 sm:p-5 border-b border-[#5C6CA8]/15 bg-gradient-to-r from-[#EBF3FC] via-[#EFEAF9] to-[#FCE4D8]/60 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#273668] to-[#4E458E] flex items-center justify-center text-white shrink-0">
                <Keyboard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base sm:text-lg text-[#18203B] font-['Syne'] tracking-[-0.02em]">
                  Keyboard Shortcuts
                </h3>
                <p className="text-xs text-[#566085]">
                  Speed through SBL Events with keyboard controls
                </p>
              </div>
            </div>

            <button
              onClick={closeShortcuts}
              className="btn-effect-magnetic-outline p-2 text-[#566085] hover:text-[#18203B] cursor-pointer"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-xs sm:text-sm">
            {shortcutGroups.map((group, groupIdx) => (
              <div key={groupIdx} className="space-y-3">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E458E]">
                  {group.title}
                </h4>

                <div className="space-y-2">
                  {group.shortcuts.map((sc, scIdx) => (
                    <div
                      key={scIdx}
                      className="p-3 rounded-2xl bg-white border border-[#5C6CA8]/18 flex items-center justify-between gap-3 hover:border-[#4E458E]/40 transition-colors"
                    >
                      <span className="text-[#18203B] text-xs sm:text-sm font-medium">
                        {sc.description}
                      </span>

                      <div className="flex items-center gap-1 shrink-0">
                        {sc.keys.map((key, keyIdx) => (
                          <React.Fragment key={keyIdx}>
                            <kbd className="px-2.5 py-1 rounded-lg bg-[#EBF3FC] border border-[#9CC8EC] font-mono font-semibold text-xs text-[#2B5C8F]">
                              {key}
                            </kbd>
                            {keyIdx < sc.keys.length - 1 && (
                              <span className="text-[#566085] text-xs font-bold">+</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="p-4 rounded-2xl bg-[#EFEAF9]/75 border border-[#C3B4EE]/60 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="text-[#566085]">
                <strong className="text-[#18203B]">Central Operations Inquiries:</strong>
                <p className="text-[11px] text-[#566085] mt-0.5">All confirmations forward to:</p>
              </div>
              <span className="text-[#18203B] font-mono font-semibold px-3 py-1 rounded-lg bg-[#FCE4D8] border border-[#F7B89B]">
                {APP_ENV.contactEmail}
              </span>
            </div>
          </div>

          <div className="p-4 bg-white border-t border-[#5C6CA8]/15 flex items-center justify-between">
            <span className="text-xs text-[#566085]">
              Press <kbd className="px-1.5 py-0.5 rounded bg-[#EBF3FC] border border-[#9CC8EC] font-mono text-[10px] text-[#2B5C8F]">ESC</kbd> anytime to dismiss
            </span>

            <button
              onClick={closeShortcuts}
              className="tactile-pill-btn px-5 py-2 text-xs cursor-pointer"
            >
              Got it
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
