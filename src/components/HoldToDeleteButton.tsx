import React, { useEffect, useRef, useState } from 'react';
import { Trash2, ShieldAlert } from 'lucide-react';

interface HoldToDeleteButtonProps {
  onConfirmDelete: () => void;
  holdDurationMs?: number;
  idleLabel?: string;
  holdingLabel?: string;
  compact?: boolean;
  disabled?: boolean;
  className?: string;
  title?: string;
  variant?: 'danger' | 'peach' | 'subtle';
}

/**
 * Tactile press-and-hold destructive trigger to eliminate accidental 1-tap deletions.
 * Supports pointer drag/touch hold and keyboard Space/Enter hold accessibility.
 */
export const HoldToDeleteButton: React.FC<HoldToDeleteButtonProps> = ({
  onConfirmDelete,
  holdDurationMs = 1100,
  idleLabel = 'Hold to Delete',
  holdingLabel = 'Keep Holding',
  compact = false,
  disabled = false,
  className = '',
  title = 'Press and hold briefly to permanently delete',
  variant = 'danger',
}) => {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [justTriggered, setJustTriggered] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const firedRef = useRef<boolean>(false);

  const stopHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsHolding(false);
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startHold = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    if (disabled || firedRef.current) return;

    setIsHolding(true);
    setProgress(0);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(100, (elapsed / holdDurationMs) * 100);
      setProgress(pct);

      if (pct >= 100) {
        firedRef.current = true;
        setJustTriggered(true);
        setIsHolding(false);
        setProgress(100);
        rafRef.current = null;
        onConfirmDelete();
        setTimeout(() => {
          firedRef.current = false;
          setJustTriggered(false);
          setProgress(0);
        }, 350);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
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
      'bg-[#FDF0EB] hover:bg-[#FCE2D8] text-[#B83B28] border-[#E89B82]/55 shadow-[0_4px_14px_-6px_rgba(184,59,40,0.22)]',
    peach:
      'bg-[#FDE6DA] hover:bg-[#FAD6C4] text-[#9E3D22] border-[#E79E7F]/55',
    subtle:
      'bg-white/80 hover:bg-[#FDF0EB] text-[#6B3A35] hover:text-[#B83B28] border-[#5C6CA8]/20 hover:border-[#E89B82]/60',
  }[variant];

  const fillGradient =
    variant === 'peach'
      ? 'linear-gradient(90deg, #F5A382 0%, #D9534F 100%)'
      : 'linear-gradient(90deg, #F6AE92 0%, #DC483A 100%)';

  const pctRounded = Math.round(progress);

  return (
    <button
      type="button"
      disabled={disabled}
      title={title}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onClick={(e) => e.stopPropagation()}
      aria-label={idleLabel}
      className={`relative overflow-hidden select-none rounded-full border font-semibold transition-transform duration-150 inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
        compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2.5 text-xs'
      } ${isHolding ? 'scale-[0.97] ring-2 ring-[#E87C64]/45' : 'hover:-translate-y-0.5'} ${
        disabled ? 'opacity-45 cursor-not-allowed' : ''
      } ${paletteClasses} ${className}`}
      style={{ touchAction: 'none' }}
    >
      {/* Animated liquid progress fill */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 pointer-events-none transition-none"
        style={{
          width: `${progress}%`,
          background: fillGradient,
          opacity: isHolding || justTriggered ? 0.92 : 0,
        }}
      />

      {/* Content */}
      <span
        className={`relative z-10 inline-flex items-center gap-1.5 transition-colors duration-100 ${
          progress > 45 ? 'text-white' : ''
        }`}
      >
        {isHolding ? (
          <ShieldAlert className={compact ? 'w-3 h-3 animate-pulse' : 'w-3.5 h-3.5 animate-pulse'} />
        ) : (
          <Trash2 className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        )}

        <span>
          {justTriggered
            ? 'Deleted'
            : isHolding
            ? `${holdingLabel} ${pctRounded}%`
            : idleLabel}
        </span>
      </span>
    </button>
  );
};
