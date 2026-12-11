import React, { useEffect, useRef, useState } from 'react';
import { Trash2, ShieldAlert, Check } from 'lucide-react';

interface HoldToDeleteButtonProps {
  onConfirmDelete: () => void | Promise<void>;
  holdDurationMs?: number;
  idleLabel?: string;
  holdingLabel?: string;
  completedLabel?: string;
  compact?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  title?: string;
  variant?: 'danger' | 'peach' | 'subtle';
  icon?: React.ReactNode;
}

/**
 * Tactile press-and-hold destructive trigger to eliminate accidental 1-tap deletions.
 * Supports 60fps requestAnimationFrame progress fill, touch scroll-drag cancellation
 * for iOS Safari / Android Chrome, and Space/Enter keyboard hold accessibility.
 */
export const HoldToDeleteButton: React.FC<HoldToDeleteButtonProps> = ({
  onConfirmDelete,
  holdDurationMs = 850,
  idleLabel = 'Hold to Delete',
  holdingLabel = 'Deleting...',
  completedLabel = 'Deleted',
  compact = false,
  fullWidth = false,
  disabled = false,
  className = '',
  title = 'Press and hold briefly to permanently delete',
  variant = 'danger',
  icon,
}) => {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [justTriggered, setJustTriggered] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const firedRef = useRef<boolean>(false);

  const stopHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pointerStartRef.current = null;
    setIsHolding(false);
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startHold = (e?: React.PointerEvent | React.KeyboardEvent) => {
    e?.stopPropagation();
    if (disabled || firedRef.current) return;

    if (e && 'clientX' in e) {
      pointerStartRef.current = { x: e.clientX, y: e.clientY };
    }

    setIsHolding(true);
    setProgress(0);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(100, (elapsed / holdDurationMs) * 100);
      setProgress(pct);

      if (pct >= 100) {
        firedRef.current = true;
        pointerStartRef.current = null;
        setJustTriggered(true);
        setIsHolding(false);
        setProgress(100);
        rafRef.current = null;
        Promise.resolve(onConfirmDelete()).finally(() => {
          window.setTimeout(() => {
            firedRef.current = false;
            setJustTriggered(false);
            setProgress(0);
          }, 350);
        });
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isHolding || !pointerStartRef.current) return;
    const dx = Math.abs(e.clientX - pointerStartRef.current.x);
    const dy = Math.abs(e.clientY - pointerStartRef.current.y);
    if (dx > 14 || dy > 14) {
      stopHold();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      startHold(e);
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      stopHold();
    }
  };

  const paletteClasses = {
    danger:
      'bg-[#FDF0EB] hover:bg-[#FCE2D8] text-[#B83B28] border-[#E89B82]/60 shadow-[0_4px_14px_-6px_rgba(184,59,40,0.22)]',
    peach:
      'bg-[#FDE6DA] hover:bg-[#FAD6C4] text-[#9E3D22] border-[#E79E7F]/60',
    subtle:
      'bg-white/90 hover:bg-[#FDF0EB] text-[#6B3A35] hover:text-[#B83B28] border-[#5C6CA8]/25 hover:border-[#E89B82]/65',
  }[variant];

  const fillGradient =
    variant === 'peach'
      ? 'linear-gradient(90deg, #F5A382 0%, #C93B2B 100%)'
      : 'linear-gradient(90deg, #F6AE92 0%, #C93B2B 100%)';

  const pctRounded = Math.round(progress);
  const textWhite = progress > 42 || justTriggered;

  return (
    <button
      type="button"
      disabled={disabled}
      title={title}
      onPointerDown={startHold}
      onPointerMove={handlePointerMove}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
      aria-label={idleLabel}
      className={`relative overflow-hidden select-none rounded-full border font-semibold transition-transform duration-150 inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
        compact ? 'px-2.5 py-1 text-[10px] sm:text-[11px]' : 'px-4 py-2.5 text-xs'
      } ${fullWidth ? 'w-full' : ''} ${
        isHolding ? 'scale-[0.97] ring-2 ring-[#E87C64]/50' : 'hover:-translate-y-0.5'
      } ${disabled ? 'opacity-45 cursor-not-allowed' : ''} ${paletteClasses} ${className}`}
      style={{ WebkitTouchCallout: 'none', touchAction: 'manipulation' }}
    >
      {/* Animated liquid progress fill */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 pointer-events-none transition-none"
        style={{
          width: `${progress}%`,
          background: fillGradient,
          opacity: isHolding || justTriggered ? 0.94 : 0,
        }}
      />

      {/* Content */}
      <span
        className={`relative z-10 inline-flex items-center gap-1.5 transition-colors duration-100 ${
          textWhite ? 'text-white' : ''
        }`}
      >
        {justTriggered ? (
          <Check className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
        ) : isHolding ? (
          <ShieldAlert className={compact ? 'w-3 h-3 animate-pulse shrink-0' : 'w-3.5 h-3.5 animate-pulse shrink-0'} />
        ) : (
          icon ?? <Trash2 className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
        )}

        <span>
          {justTriggered
            ? completedLabel
            : isHolding
            ? `${holdingLabel} ${pctRounded}%`
            : idleLabel}
        </span>
      </span>
    </button>
  );
};
