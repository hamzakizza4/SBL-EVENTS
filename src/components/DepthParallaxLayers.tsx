import React, { useEffect, useRef } from 'react';

interface DepthParallaxSectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  enablePointer?: boolean;
}

/**
 * Provides zero-rerender scroll & pointer progress CSS custom properties (--parallax-y, --px, --py)
 * scoped via IntersectionObserver so off-screen sections and coarse touch devices never thrash scroll frames.
 */
export const DepthParallaxSection: React.FC<DepthParallaxSectionProps> = ({
  children,
  className = '',
  id,
  enablePointer = true,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    if (prefersReduced || isCoarsePointer) {
      el.style.setProperty('--parallax-y', '0px');
      el.style.setProperty('--px', '0px');
      el.style.setProperty('--py', '0px');
      return;
    }

    let rafId = 0;
    let isVisible = false;
    let targetPx = 0;
    let targetPy = 0;
    let currentPx = 0;
    let currentPy = 0;

    const update = () => {
      rafId = 0;
      if (!isVisible) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const centerOffset = (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh;
      const clamped = Math.max(-1, Math.min(1, centerOffset));
      el.style.setProperty('--parallax-y', `${(clamped * 42).toFixed(1)}px`);

      if (enablePointer) {
        currentPx += (targetPx - currentPx) * 0.14;
        currentPy += (targetPy - currentPy) * 0.14;
        el.style.setProperty('--px', `${currentPx.toFixed(1)}px`);
        el.style.setProperty('--py', `${currentPy.toFixed(1)}px`);
        if (Math.abs(targetPx - currentPx) > 0.15 || Math.abs(targetPy - currentPy) > 0.15) {
          rafId = requestAnimationFrame(update);
        }
      }
    };

    const schedule = () => {
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) {
          schedule();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '140px 0px' }
    );
    observer.observe(el);

    const onPointerMove = (e: PointerEvent) => {
      if (!enablePointer || !isVisible || e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetPx = nx * 16;
      targetPy = ny * 12;
      schedule();
    };

    const onPointerLeave = () => {
      targetPx = 0;
      targetPy = 0;
      schedule();
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    if (enablePointer) {
      el.addEventListener('pointermove', onPointerMove, { passive: true });
      el.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (enablePointer) {
        el.removeEventListener('pointermove', onPointerMove);
        el.removeEventListener('pointerleave', onPointerLeave);
      }
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [enablePointer]);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`relative ${className}`}
      style={{
        ['--parallax-y' as string]: '0px',
        ['--px' as string]: '0px',
        ['--py' as string]: '0px',
      }}
    >
      {children}
    </section>
  );
};

interface DepthLayerProps {
  children?: React.ReactNode;
  /** Depth multiplier: negative = slower/distant background, positive = faster foreground */
  depth?: number;
  /** Pointer sensitivity multiplier */
  pointerFactor?: number;
  className?: string;
}

export const DepthLayer: React.FC<DepthLayerProps> = ({
  children,
  depth = 0.25,
  pointerFactor = 0.5,
  className = '',
}) => {
  return (
    <div
      className={`min-w-0 ${className}`}
      style={{
        transform: `translate3d(calc(var(--px, 0px) * ${pointerFactor}), calc(var(--parallax-y, 0px) * ${depth} + var(--py, 0px) * ${pointerFactor}), 0)`,
      }}
    >
      {children}
    </div>
  );
};

interface ParallaxTiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTiltDeg?: number;
}

/**
 * Elevated frosted porcelain-lavender card with hairline border, subtle 3D pointer tilt,
 * and faint sunset-peach + powder-blue radial specular follow.
 */
export const ParallaxTiltCard: React.FC<ParallaxTiltCardProps> = ({
  children,
  className = '',
  onClick,
  maxTiltDeg = 4.5,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotY = (x - 0.5) * maxTiltDeg * 2;
    const rotX = (0.5 - y) * maxTiltDeg * 2;

    el.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-2px)`;
    if (glowRef.current) {
      glowRef.current.style.opacity = '1';
      glowRef.current.style.background = `radial-gradient(360px circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(247, 184, 155, 0.28), rgba(156, 200, 236, 0.16) 45%, transparent 70%)`;
    }
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (el) {
      el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`relative bg-white/90 border border-[#5C6CA8]/18 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:border-[#8D7AD8]/45 hover:shadow-[0_24px_60px_-24px_rgba(56,72,128,0.22)] ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300"
      />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
};
