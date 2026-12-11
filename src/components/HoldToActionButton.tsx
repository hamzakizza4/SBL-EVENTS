import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Phone, MessageCircle, Check } from 'lucide-react';
import { openExternalLink } from '../utils/browserSafe';

export type HoldActionVariant = 'reserve' | 'call' | 'whatsapp';

interface HoldToActionButtonProps {
  variant: HoldActionVariant;
  label?: string;
  sublabel?: string;
  holdingLabel?: string;
  completedLabel?: string;
  holdDurationMs?: number;
  onTrigger?: () => void;
  href?: string;
  external?: boolean;
  icon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  compact?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  showPercent?: boolean;
  className?: string;
  title?: string;
  id?: string;
}

/**
 * Tactile press-and-hold action control for Reserve, Call, and WhatsApp buttons.
 * Uses 60fps requestAnimationFrame liquid fill, drag-cancellation so page scrolling
 * on iOS/Android never accidentally misfires, and Space/Enter keyboard hold support.
 */
export const HoldToActionButton: React.FC<HoldToActionButtonProps> = ({
  variant,
  label,
  sublabel,
  holdingLabel,
  completedLabel,
  holdDurationMs = 650,
  onTrigger,
  href,
  external,
  icon,
  trailingIcon,
  compact = false,
  size = 'md',
  fullWidth = false,
  disabled = false,
  showPercent = true,
  className = '',
  title,
  id,
}) => {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [justTriggered, setJustTriggered] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const firedRef = useRef<boolean>(false);

  const defaultLabels: Record<HoldActionVariant, { idle: string; holding: string; done: string }> = {
    reserve: {
      idle: 'Hold to Reserve',
      holding: 'Reserving...',
      done: 'Opening...',
    },
    call: {
      idle: 'Hold to Call',
      holding: 'Dialing...',
      done: 'Calling...',
    },
    whatsapp: {
      idle: 'Hold for WhatsApp',
      holding: 'Opening WhatsApp...',
      done: 'Launched',
    },
  };

  const idleText = label || defaultLabels[variant].idle;
  const activeHoldText = holdingLabel || defaultLabels[variant].holding;
  const doneText = completedLabel || defaultLabels[variant].done;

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

  const executeAction = () => {
    if (onTrigger) {
      onTrigger();
    }
    if (href && typeof window !== 'undefined') {
      const isTelOrMail = href.startsWith('tel:') || href.startsWith('mailto:');
      const shouldOpenExternal = external ?? (!isTelOrMail && href.startsWith('http'));
      if (shouldOpenExternal) {
        openExternalLink(href);
      } else {
        window.location.href = href;
      }
    }
  };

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
        executeAction();
        window.setTimeout(() => {
          firedRef.current = false;
          setJustTriggered(false);
          setProgress(0);
        }, 450);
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

  const resolvedSize = compact ? 'xs' : size;
  const sizeClasses = {
    xs: 'px-3 py-1.5 text-[11px]',
    sm: 'px-4 py-2 text-xs',
    md: 'px-5 py-2.5 text-xs sm:text-sm',
    lg: 'px-7 py-3.5 text-xs sm:text-sm',
  }[resolvedSize];

  const variantStyles: Record<
    HoldActionVariant,
    {
      container: string;
      ring: string;
      fill: string;
      iconColor: string;
      fillTextDark?: boolean;
    }
  > = {
    reserve: {
      container:
        'bg-gradient-to-br from-[#F9FBFF] via-[#EFEAF9] to-[#DCEBF9] text-[#18203B] border-[#5C6CA8]/28 shadow-[0_10px_24px_-12px_rgba(78,69,142,0.34),inset_0_1px_0_rgba(255,255,255,0.9)]',
      ring: 'ring-2 ring-[#4E458E]/40',
      fill: 'linear-gradient(90deg, #4E458E 0%, #273668 65%, #2B5C8F 100%)',
      iconColor: 'text-[#4E458E]',
    },
    call: {
      container:
        'bg-gradient-to-br from-[#F9FBFF] via-[#EBF3FC] to-[#DCEBF9] text-[#18203B] border-[#2B5C8F]/28 shadow-[0_10px_24px_-12px_rgba(43,92,143,0.3),inset_0_1px_0_rgba(255,255,255,0.9)]',
      ring: 'ring-2 ring-[#2B5C8F]/40',
      fill: 'linear-gradient(90deg, #2B5C8F 0%, #273668 100%)',
      iconColor: 'text-[#2B5C8F]',
    },
    whatsapp: {
      container:
        'bg-gradient-to-br from-[#F9FBFF] via-[#FCE4D8]/65 to-[#E3F5EE]/85 text-[#18203B] border-[#1E6B52]/28 shadow-[0_10px_24px_-12px_rgba(30,107,82,0.28),inset_0_1px_0_rgba(255,255,255,0.9)]',
      ring: 'ring-2 ring-[#1E6B52]/40',
      fill: 'linear-gradient(90deg, #1E6B52 0%, #2B5C8F 100%)',
      iconColor: 'text-[#1E6B52]',
    },
  };

  const styleMeta = variantStyles[variant];
  const pctRounded = Math.round(progress);
  const textTurnedWhite = progress > 42 || justTriggered;

  const defaultIcon =
    variant === 'call' ? (
      <Phone className={resolvedSize === 'xs' ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
    ) : variant === 'whatsapp' ? (
      <MessageCircle className={resolvedSize === 'xs' ? 'w-3 h-3 shrink-0' : 'w-4 h-4 shrink-0'} />
    ) : (
      <Calendar className={resolvedSize === 'xs' ? 'w-3 h-3 shrink-0' : 'w-4 h-4 shrink-0'} />
    );

  return (
    <button
      id={id}
      type="button"
      disabled={disabled}
      title={title || `${idleText} (${(holdDurationMs / 1000).toFixed(1)}s hold)`}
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
      aria-label={idleText}
      className={`relative overflow-hidden select-none rounded-full border font-semibold transition-transform duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${sizeClasses} ${
        fullWidth ? 'w-full' : ''
      } ${isHolding ? `scale-[0.97] ${styleMeta.ring}` : 'hover:-translate-y-0.5'} ${
        disabled ? 'opacity-45 cursor-not-allowed' : ''
      } ${styleMeta.container} ${className}`}
      style={{ WebkitTouchCallout: 'none', touchAction: 'manipulation' }}
    >
      {/* Liquid fill bar */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 pointer-events-none"
        style={{
          width: `${progress}%`,
          background: styleMeta.fill,
          opacity: isHolding || justTriggered ? 0.96 : 0,
        }}
      />

      {/* Foreground Label + Progress */}
      <span
        className={`relative z-10 inline-flex items-center justify-center gap-1.5 transition-colors duration-100 ${
          textTurnedWhite ? 'text-white' : 'text-[#18203B]'
        }`}
      >
        <span className={textTurnedWhite ? 'text-white' : styleMeta.iconColor}>
          {justTriggered ? (
            <Check className={resolvedSize === 'xs' ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
          ) : (
            icon ?? defaultIcon
          )}
        </span>

        {sublabel ? (
          <span className="flex flex-col text-left leading-tight">
            <span className="text-[10px] uppercase tracking-wider opacity-85 font-semibold">
              {justTriggered
                ? doneText
                : isHolding
                ? showPercent
                  ? `${activeHoldText} ${pctRounded}%`
                  : activeHoldText
                : idleText}
            </span>
            <span className="text-xs font-mono font-semibold">{sublabel}</span>
          </span>
        ) : (
          <span>
            {justTriggered
              ? doneText
              : isHolding
              ? showPercent
                ? `${activeHoldText} ${pctRounded}%`
                : activeHoldText
              : idleText}
          </span>
        )}

        {trailingIcon && !isHolding && !justTriggered && trailingIcon}
      </span>
    </button>
  );
};
