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

  const paletteStyles = {
    danger: {
      classes:
        'bg-gradient-to-b from-[#FFF8F5] via-[#FDECE4] to-[#F9D7C9] hover:from-[#FFFFFF] hover:to-[#F7CBB9] text-[#B83B28] border-[#E48C74]/70',
      lip: 'rgba(196, 74, 54, 0.36)',
      glow: 'rgba(184, 59, 40, 0.28)',
      fill: 'linear-gradient(90deg, #F5A382 0%, #C93B2B 100%)',
    },
    peach: {
      classes:
        'bg-gradient-to-b from-[#FFF9F4] via-[#FDE6DA] to-[#FAD1BA] hover:from-[#FFFFFF] hover:to-[#F8C4A7] text-[#9E3D22] border-[#E29372]/70',
      lip: 'rgba(181, 84, 50, 0.34)',
      glow: 'rgba(181, 84, 50, 0.25)',
      fill: 'linear-gradient(90deg, #F5A382 0%, #C93B2B 100%)',
    },
    subtle: {
      classes:
        'bg-gradient-to-b from-[#FFFFFF] via-[#F5F8FE] to-[#EAF0FB] hover:from-[#FFFFFF] hover:to-[#FCE6DE] text-[#6B3A35] hover:text-[#B83B28] border-[#5C6CA8]/28 hover:border-[#E48C74]/70',
      lip: 'rgba(124, 138, 194, 0.34)',
      glow: 'rgba(92, 108, 168, 0.2)',
      fill: 'linear-gradient(90deg, #F6AE92 0%, #C93B2B 100%)',
    },
  }[variant];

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
      className={`relative overflow-hidden select-none rounded-full border font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
        compact ? 'btn-3d-hold-compact px-2.5 py-1 text-[10px] sm:text-[11px]' : 'btn-3d-hold px-4 py-2.5 text-xs'
      } ${fullWidth ? 'w-full' : ''} ${
        isHolding ? 'btn-3d-holding ring-2 ring-[#E87C64]/50' : ''
      } ${disabled ? 'opacity-45 cursor-not-allowed' : ''} ${paletteStyles.classes} ${className}`}
      style={{
        WebkitTouchCallout: 'none',
        touchAction: 'manipulation',
        ['--btn-3d-lip' as string]: paletteStyles.lip,
        ['--btn-3d-glow' as string]: paletteStyles.glow,
      }}
    >
      {/* Top 3D Glass Specular Cap */}
      <span
        aria-hidden="true"
        className="btn-3d-gloss-cap absolute inset-0 rounded-full pointer-events-none z-[1]"
      />

      {/* Animated 3D liquid progress fill */}
      <span
        aria-hidden="true"
        className="btn-3d-liquid-fill absolute inset-y-0 left-0 pointer-events-none transition-none z-[2]"
        style={{
          width: `${progress}%`,
          background: paletteStyles.fill,
          opacity: isHolding || justTriggered ? 0.96 : 0,
        }}
      />

      {/* Content */}
      <span
        className={`relative z-10 inline-flex items-center gap-1.5 transition-colors duration-100 ${
          textWhite ? 'text-white drop-shadow-[0_1px_1px_rgba(24,32,59,0.28)]' : ''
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
