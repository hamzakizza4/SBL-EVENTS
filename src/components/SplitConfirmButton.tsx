import React, { useEffect, useState } from 'react';
import { Trash2, Check, X, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SplitConfirmButtonProps {
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
  triggerLabel?: string;
  cancelLabel?: string;
  confirmLabel?: string;
  title?: string;
  compact?: boolean;
  disabled?: boolean;
  className?: string;
  mode?: 'split-inline' | 'always-split';
  intent?: 'danger' | 'peach' | 'confirm';
  icon?: React.ReactNode;
}

/**
 * Split Confirm Control:
 * Pairs an unmistakable left Cancel segment with a right Confirm segment inside
 * a unified two-zone split pill so every deletion or critical action requires deliberate confirmation.
 */
export const SplitConfirmButton: React.FC<SplitConfirmButtonProps> = ({
  onConfirm,
  onCancel,
  triggerLabel = 'Delete',
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  title,
  compact = false,
  disabled = false,
  className = '',
  mode = 'split-inline',
  intent = 'danger',
  icon,
}) => {
  const [isSplitOpen, setIsSplitOpen] = useState(mode === 'always-split');
  const [isExecuting, setIsExecuting] = useState(false);

  useEffect(() => {
    if (mode !== 'split-inline' || !isSplitOpen) return;
    const timer = window.setTimeout(() => setIsSplitOpen(false), 6000);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSplitOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onEsc);
    };
  }, [isSplitOpen, mode]);

  const handleConfirm = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled || isExecuting) return;
    try {
      setIsExecuting(true);
      await onConfirm();
      if (mode === 'split-inline') setIsSplitOpen(false);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isExecuting) return;
    if (mode === 'split-inline') {
      setIsSplitOpen(false);
    }
    onCancel?.();
  };

  const triggerPalette = {
    danger:
      'bg-[#FDF0EB] hover:bg-[#FCE2D8] text-[#B83B28] border-[#E89B82]/60 shadow-[0_4px_14px_-6px_rgba(184,59,40,0.2)]',
    peach:
      'bg-[#FDE6DA] hover:bg-[#FAD6C4] text-[#9E3D22] border-[#E79E7F]/60',
    confirm:
      'bg-[#EFEAF9] hover:bg-[#E4DCF7] text-[#4E458E] border-[#C3B4EE]/70',
  }[intent];

  const confirmSegmentPalette = {
    danger: 'bg-[#C93B2B] hover:bg-[#B33021] text-white',
    peach: 'bg-[#B55432] hover:bg-[#9C4426] text-white',
    confirm: 'bg-[#4E458E] hover:bg-[#3F3778] text-white',
  }[intent];

  const defaultIcon =
    icon ??
    (intent === 'confirm' ? (
      <Check className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
    ) : (
      <Trash2 className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
    ));

  if (mode === 'split-inline' && !isSplitOpen) {
    return (
      <button
        type="button"
        disabled={disabled}
        title={title || triggerLabel}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) setIsSplitOpen(true);
        }}
        className={`rounded-full border font-semibold transition-all duration-150 inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
          compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2.5 text-xs'
        } ${disabled ? 'opacity-45 cursor-not-allowed' : 'hover:-translate-y-0.5'} ${triggerPalette} ${className}`}
      >
        {defaultIcon}
        <span>{triggerLabel}</span>
      </button>
    );
  }

  return (
    <AnimatePresence initial={false}>
      <motion.div
        initial={{ opacity: 0.7, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        role="group"
        aria-label="Split confirmation control"
        className={`inline-flex items-stretch rounded-full border border-[#5C6CA8]/25 bg-white shadow-[0_6px_18px_-8px_rgba(24,32,59,0.22)] overflow-hidden select-none ${
          mode === 'always-split' ? 'w-full' : ''
        } ${className}`}
      >
        <button
          type="button"
          onClick={handleCancel}
          disabled={isExecuting}
          className={`flex items-center justify-center gap-1 bg-[#F4F8FE] hover:bg-[#E6EFFB] text-[#566085] hover:text-[#18203B] font-semibold border-r border-[#5C6CA8]/20 transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'always-split' ? 'flex-1 py-2.5 px-4 text-xs' : compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
          }`}
        >
          <X className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
          <span>{cancelLabel}</span>
        </button>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={disabled || isExecuting}
          className={`flex items-center justify-center gap-1.5 font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${confirmSegmentPalette} ${
            mode === 'always-split' ? 'flex-1 py-2.5 px-4 text-xs' : compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
          }`}
        >
          {intent === 'confirm' ? (
            <Check className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
          ) : (
            <ShieldAlert className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
          )}
          <span>{isExecuting ? 'Working...' : confirmLabel}</span>
        </button>
      </motion.div>
    </AnimatePresence>
  );
};
