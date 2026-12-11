import { useEffect } from 'react';

/**
 * Silky smooth inertia scrolling for desktop wheel navigation.
 * Yields immediately to scrollable containers, interactive wheel-zoom canvases,
 * external scrollTo jumps, keyboard navigation, and dynamic layout height changes.
 */
export function useSmoothInertiaScroll(enabled: boolean = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReducedMotion || isCoarsePointer) return;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let lastProgrammaticY = window.scrollY;
    let rafId: number | null = null;
    let isAnimating = false;
    let lastTime = performance.now();

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      isAnimating = false;
    };

    const hasScrollableAncestor = (el: HTMLElement | null, deltaY: number): boolean => {
      let node: HTMLElement | null = el;
      while (node && node !== document.body && node !== document.documentElement) {
        // Only bypass page scroll if an element explicitly opts into wheel capture
        if (node.dataset.captureWheel !== undefined) {
          return true;
        }
        const style = window.getComputedStyle(node);
        // Any fixed overlay (splash screen, modal, drawer) traps wheel scrolling cleanly
        if (style.position === 'fixed') {
          return true;
        }
        const overflowY = style.overflowY;
        if (
          (overflowY === 'auto' || overflowY === 'scroll') &&
          node.scrollHeight > node.clientHeight + 2
        ) {
          // Let inner container scroll unless it is already at its scroll boundary
          const atTop = node.scrollTop <= 0;
          const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
          if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
            return true;
          }
        }
        node = node.parentElement;
      }
      return false;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const maxScroll = getMaxScroll();
      targetY = Math.max(0, Math.min(maxScroll, targetY));
      currentY = Math.max(0, Math.min(maxScroll, currentY));

      const smoothing = 1 - Math.exp(-13 * dt);
      const diff = targetY - currentY;

      if (Math.abs(diff) < 0.5) {
        const finalY = Math.round(targetY);
        lastProgrammaticY = finalY;
        window.scrollTo(0, finalY);
        currentY = finalY;
        stopLoop();
        return;
      }

      currentY += diff * smoothing;
      lastProgrammaticY = currentY;
      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!isAnimating) {
        isAnimating = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onWheel = (e: WheelEvent) => {
      // Allow pinch zoom, pure horizontal trackpad gestures, or open modals / scrollable boxes
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.body.style.overflow === 'hidden') return;

      const target = e.target as HTMLElement | null;
      if (hasScrollableAncestor(target, e.deltaY)) return;

      const maxScroll = getMaxScroll();
      if (maxScroll <= 0) return;

      e.preventDefault();
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
        lastProgrammaticY = window.scrollY;
      }

      const multiplier = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? window.innerHeight * 0.85 : 1;
      const delta = e.deltaY * multiplier;
      // Snap target back to current position when reversing direction for crisp responsiveness
      if (isAnimating && delta !== 0 && Math.sign(delta) !== Math.sign(targetY - currentY)) {
        targetY = currentY;
      }
      targetY = Math.max(0, Math.min(maxScroll, targetY + delta));
      startLoop();
    };

    const onNativeScroll = () => {
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
        lastProgrammaticY = window.scrollY;
      } else if (Math.abs(window.scrollY - lastProgrammaticY) > 12) {
        // Yield immediately if an external scrollTo / scrollbar drag took over
        stopLoop();
        currentY = window.scrollY;
        targetY = window.scrollY;
        lastProgrammaticY = window.scrollY;
      }
    };

    const syncReset = () => {
      stopLoop();
      currentY = window.scrollY;
      targetY = window.scrollY;
      lastProgrammaticY = window.scrollY;
    };

    const onResize = () => {
      const maxScroll = getMaxScroll();
      targetY = Math.min(targetY, maxScroll);
      currentY = Math.min(currentY, maxScroll);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('touchstart', syncReset, { passive: true });
    window.addEventListener('keydown', syncReset, { passive: true });
    window.addEventListener('sbl:scroll-reset', syncReset);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('touchstart', syncReset);
      window.removeEventListener('keydown', syncReset);
      window.removeEventListener('sbl:scroll-reset', syncReset);
      stopLoop();
    };
  }, [enabled]);
}
