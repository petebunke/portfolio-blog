'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import Box, { type BoxProps } from '@mui/material/Box';

// Fade-in on load and on scroll.
//
// Everything wrapped in <Reveal> starts invisible and rises into place the
// first time it comes into view: on first load, whatever is on screen fades in
// one piece after another; the rest waits until you scroll to it.
//
// After that first load, pages you navigate to (like switching category) show
// what's on screen right away, so the category animation isn't covered up.
// Only things further down still fade in as you scroll.

const STAGGER_MS = 100;
const MAX_STAGGER = 8;

let firstLoadDone = false;
let observer: IntersectionObserver | null = null;

function getObserver() {
  if (observer) return observer;
  observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      // Top to bottom, left to right.
      .sort(
        (a, b) =>
          a.boundingClientRect.top - b.boundingClientRect.top ||
          a.boundingClientRect.left - b.boundingClientRect.left,
      )
      .forEach((entry, i) => {
        const el = entry.target as HTMLElement;
        el.style.transitionDelay = `${Math.min(i, MAX_STAGGER) * STAGGER_MS}ms`;
        el.dataset.reveal = 'shown';
        observer?.unobserve(el);
      });
  });
  return observer;
}

function isOnScreen(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}

export default function Reveal({ children, ...props }: BoxProps & { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.reveal === 'shown') return;
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      (firstLoadDone && isOnScreen(el))
    ) {
      el.dataset.reveal = 'instant';
      return;
    }
    const io = getObserver();
    io.observe(el);
    // Anything appearing more than a moment after the first load comes from
    // navigating within the site.
    if (!firstLoadDone) setTimeout(() => (firstLoadDone = true), 1000);
    return () => io.unobserve(el);
  }, []);

  return (
    <Box ref={ref} data-reveal="hidden" {...props}>
      {children}
    </Box>
  );
}

/** The fade itself; added to the page once (see BlogLayout). */
export const revealStyles = {
  '[data-reveal]': {
    transition:
      'opacity 1200ms cubic-bezier(0.2, 0.8, 0.2, 1), transform 1200ms cubic-bezier(0.2, 0.8, 0.2, 1)',
  },
  '[data-reveal="hidden"]': { opacity: 0, transform: 'translateY(24px)' },
  '[data-reveal="instant"]': { transition: 'none' },
  '@media (prefers-reduced-motion: reduce)': {
    '[data-reveal]': { opacity: '1 !important', transform: 'none !important' },
  },
};
