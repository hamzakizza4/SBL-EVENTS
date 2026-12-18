import { useEffect } from 'react';

/**
 * Coordinates smooth native scrolling without intercepting wheel/touch events,
 * preventing inertia fighting, trackpad stutter, and dynamic height scroll jumps.
 */
export function useSmoothInertiaScroll(enabled: boolean = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handleScrollReset = () => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    };

    window.addEventListener('sbl:scroll-reset', handleScrollReset);
    return () => {
      window.removeEventListener('sbl:scroll-reset', handleScrollReset);
    };
  }, [enabled]);
}
