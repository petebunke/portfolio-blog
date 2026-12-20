'use client';

import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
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

const STAGGER_MS = 120;
const MAX_STAGGER = 8;

let firstLoadDone = false;
let observer: IntersectionObserver | null = null;
let eagerObserver: IntersectionObserver | null = null;
let firstLoadBatch: HTMLElement[] = [];

/** Fade in a group of elements, top to bottom, left to right. */
function revealInOrder(els: HTMLElement[]) {
  els
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left)
    .forEach(({ el }, i) => {
      el.style.transitionDelay = `${Math.min(i, MAX_STAGGER) * STAGGER_MS}ms`;
      el.dataset.reveal = 'shown';
    });
}

// Safety net, checked as you scroll (and when the window resizes): anything
// still waiting that has reached the screen (or that you've scrolled past)
// fades in, even if the browser didn't report it coming into view. iPhones can
// miss those reports when the page suddenly gets shorter (a search with the
// keyboard open). And at the very bottom of the page, where nothing further
// can scroll into view, everything still waiting fades in.
let bottomListener = false;
let checkQueued = false;
function revealArrived() {
  if (checkQueued) return;
  checkQueued = true;
  requestAnimationFrame(() => {
    checkQueued = false;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const waiting = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal="hidden"]'),
    ).filter(
      (el) =>
        el.offsetParent !== null &&
        // Not mid-way through a fresh start (those fade in a moment later).
        !replaying.has(el) &&
        (atBottom || el.getBoundingClientRect().top < window.innerHeight * 0.85),
    );
    if (waiting.length === 0) return;
    waiting.forEach((el) => {
      observer?.unobserve(el);
      eagerObserver?.unobserve(el);
    });
    revealInOrder(waiting);
  });
}
/** Fade in anything waiting that's now on screen (e.g. after the page's content changed). */
export function revealOnScreen() {
  revealArrived();
}
function listenForArrivals() {
  if (bottomListener) return;
  bottomListener = true;
  window.addEventListener('scroll', revealArrived, { passive: true });
  window.addEventListener('resize', revealArrived, { passive: true });
}
// Pieces hidden by replayReveal() that are about to fade in on their own.
const replaying = new Set<HTMLElement>();

function makeObserver(rootMargin: string) {
  const io = new IntersectionObserver(
    (entries) => {
      const arriving = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      arriving.forEach((el) => io.unobserve(el));
      revealInOrder(arriving);
    },
    { rootMargin },
  );
  return io;
}

/**
 * Things just below the fold on load (the next row) start fading in the
 * moment they appear. Things further down wait until they're a good way into
 * view (past the bottom 15% of the window) so you actually see them fade in.
 */
function getObserver(el: HTMLElement) {
  const justBelowFold = !firstLoadDone && el.getBoundingClientRect().top < window.innerHeight * 1.6;
  if (justBelowFold) return (eagerObserver ??= makeObserver('0px'));
  return (observer ??= makeObserver('0px 0px -15% 0px'));
}

/** Whether the page is still in its first load (not reached by a link within the site). */
export function isFirstLoad() {
  return !firstLoadDone;
}

function isOnScreen(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}

/**
 * Start the page's fade-ins over from where it's scrolled to now, as on a
 * first load: what's on screen fades in one piece after another, and what's
 * further down waits until you scroll to it. For a post page reached by a link
 * within the site (which otherwise shows what's on screen right away), and
 * one that has just jumped to a new scroll position (on a phone, opening at
 * the article), where the fade-ins were decided before the jump.
 */
export function replayReveal(from: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Only the current page's pieces (pages visited earlier stay in the
  // document, hidden), from `from` onward (not the site header, which is the
  // same on every page), and not the ones above the screen.
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
    (el) =>
      el.offsetParent !== null &&
      (from.contains(el) || from.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      el.getBoundingClientRect().bottom > 0,
  );
  els.forEach((el) => {
    observer?.unobserve(el);
    eagerObserver?.unobserve(el);
    // Hide instantly (no fade-out), then fade in from there.
    el.style.transition = 'none';
    el.style.transitionDelay = '';
    el.dataset.reveal = 'hidden';
  });
  void document.body.offsetHeight;
  els.forEach((el) => (el.style.transition = ''));
  const onScreen = els.filter(isOnScreen);
  els
    .filter((el) => !onScreen.includes(el))
    .forEach((el) => (observer ??= makeObserver('0px 0px -15% 0px')).observe(el));
  onScreen.forEach((el) => replaying.add(el));
  listenForArrivals();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      onScreen.forEach((el) => replaying.delete(el));
      revealInOrder(onScreen);
    }),
  );
}

// A link (the logo) asked for the next listing page to fade in afresh.
let replayPending = false;

/**
 * Make the listing page the logo leads to fade in as on a first load. Call it
 * on click: the page fades in once it appears, or right away if it's already
 * the page being shown.
 */
export function requestReplay({ samePage }: { samePage: boolean }) {
  replayPending = true;
  if (samePage) window.dispatchEvent(new Event('reveal-replay'));
}

/** For a listing page: start its fade-ins over (from `root` on) when asked to. */
export function useReplayRoot(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const run = () => {
      const el = root.current;
      if (!replayPending || !el || el.offsetParent === null) return;
      replayPending = false;
      replayReveal(el);
    };
    run();
    window.addEventListener('reveal-replay', run);
    return () => window.removeEventListener('reveal-replay', run);
  }, [root]);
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
    let observing: IntersectionObserver | null = null;
    if (!firstLoadDone && isOnScreen(el)) {
      // On first load, everything on screen (even if only partly) fades in
      // together, one after another, once the page has painted.
      if (firstLoadBatch.length === 0) {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            revealInOrder(firstLoadBatch);
            firstLoadBatch = [];
          }),
        );
      }
      firstLoadBatch.push(el);
    } else {
      listenForArrivals();
      const io = getObserver(el);
      io.observe(el);
      observing = io;
    }
    // Anything appearing more than a moment after the first load comes from
    // navigating within the site.
    if (!firstLoadDone) setTimeout(() => (firstLoadDone = true), 1000);
    return () => observing?.unobserve(el);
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
      'opacity 1400ms cubic-bezier(0.2, 0.8, 0.2, 1), transform 1400ms cubic-bezier(0.2, 0.8, 0.2, 1)',
  },
  '[data-reveal="hidden"]': { opacity: 0, transform: 'translateY(40px)' },
  '[data-reveal="instant"]': { transition: 'none' },
  '@media (prefers-reduced-motion: reduce)': {
    '[data-reveal]': { opacity: '1 !important', transform: 'none !important' },
  },
};
