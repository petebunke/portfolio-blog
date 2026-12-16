'use client';

import { useLayoutEffect, type RefObject } from 'react';

/**
 * Fades in the `[data-reveal]` elements inside `container` the first time each
 * one scrolls into view. Elements already on screen when the page loads are
 * left alone, so nothing above the fold flickers.
 */
export function useScrollReveal(container: RefObject<HTMLElement | null>, deps: unknown[]) {
  useLayoutEffect(() => {
    const root = container.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    const below = items.filter(
      (el) => el.dataset.reveal !== 'shown' && el.getBoundingClientRect().top > window.innerHeight,
    );
    below.forEach((el) => (el.dataset.reveal = 'hidden'));

    const observer = new IntersectionObserver(
      (entries) => {
        // Cards arriving together (one row) fade in one after another.
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, i) => {
            const el = entry.target as HTMLElement;
            el.style.transitionDelay = `${i * 90}ms`;
            el.dataset.reveal = 'shown';
            observer.unobserve(el);
          });
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    below.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Styles for elements using useScrollReveal. */
export const scrollRevealSx = {
  '&[data-reveal]': {
    transition:
      'opacity 700ms cubic-bezier(0.2, 0.8, 0.2, 1), transform 700ms cubic-bezier(0.2, 0.8, 0.2, 1)',
  },
  '&[data-reveal="hidden"]': { opacity: 0, transform: 'translateY(28px)' },
} as const;
