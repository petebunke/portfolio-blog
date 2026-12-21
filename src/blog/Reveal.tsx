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

// What's actually visible. On phones the on-screen keyboard covers the bottom
// of the window, but browsers still count the area behind it as on screen,
// so things would fade in where you can't see them. Some report the smaller
// visible area (visualViewport); iPhones may not, so while you're typing in a
// text field on a touch screen, the bottom half of the window counts as
// covered by the keyboard.
function isTyping() {
  const el = document.activeElement;
  return (
    window.matchMedia('(pointer: coarse)').matches &&
    el instanceof HTMLElement &&
    (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
  );
}
// Set once the browser has shown that it reports the keyboard (the visible
// area shrank); from then on its report is trusted instead of the estimate.
let reportsKeyboard = false;
function visibleArea() {
  const vv = window.visualViewport;
  const top = vv ? vv.offsetTop : 0;
  let height = vv ? vv.height : window.innerHeight;
  if (height < window.innerHeight * 0.75) reportsKeyboard = true;
  else if (!reportsKeyboard && isTyping()) height = window.innerHeight * 0.5;
  return { top, height };
}

// Things just below the fold on first load start fading in the moment they
// appear; the rest wait until they're a good way into view (past the bottom
// 15% of what's visible) so you actually see them fade in.
const eager = new WeakSet<HTMLElement>();
// Pieces hidden by replayReveal() that are about to fade in on their own.
const replaying = new Set<HTMLElement>();

/**
 * Fades in everything waiting that has come into view (or that you've
 * scrolled past). Run when the browser reports something coming into view,
 * and also on every scroll, resize, keyboard opening or closing, and search,
 * because iPhones can miss those reports (when a search suddenly shortens the
 * page with the keyboard open). At the very bottom of the page, where nothing
 * further can scroll into view, everything still waiting fades in.
 */
let checkQueued = false;
function revealArrived() {
  if (checkQueued) return;
  checkQueued = true;
  requestAnimationFrame(() => {
    checkQueued = false;
    const view = visibleArea();
    const atBottom =
      window.scrollY + view.top + view.height >= document.documentElement.scrollHeight - 2;
    const arrived = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal="hidden"]'),
    ).filter((el) => {
      if (el.offsetParent === null || replaying.has(el)) return false;
      if (atBottom) return true;
      const line = view.top + view.height * (eager.has(el) ? 1 : 0.85);
      return el.getBoundingClientRect().top < line;
    });
    if (arrived.length === 0) return;
    arrived.forEach((el) => observer?.unobserve(el));
    revealInOrder(arrived);
  });
}
// Set while a search is changing the list: pieces it adds wait and fade in
// like ones you scroll to, instead of showing at once like a new page's.
let liveUpdate = false;

/** Call just before changing the page's content in place (a search). */
export function revealAddedAsArrivals() {
  liveUpdate = true;
  requestAnimationFrame(() => (liveUpdate = false));
}

/** Fade in anything waiting that's now in view (e.g. after the page's content changed). */
export function revealOnScreen() {
  revealArrived();
}

/** Show anything waiting that's now on screen, without fading (a desktop search). */
export function showOnScreenNow() {
  document.querySelectorAll<HTMLElement>('[data-reveal="hidden"]').forEach((el) => {
    if (el.offsetParent === null || !isOnScreen(el)) return;
    observer?.unobserve(el);
    el.style.transitionDelay = '';
    el.dataset.reveal = 'instant';
  });
}
let listening = false;
function listenForArrivals() {
  if (listening) return;
  listening = true;
  const opts = { passive: true };
  window.addEventListener('scroll', revealArrived, opts);
  window.addEventListener('resize', revealArrived, opts);
  window.visualViewport?.addEventListener('resize', revealArrived, opts);
  window.visualViewport?.addEventListener('scroll', revealArrived, opts);
  // The keyboard closing (leaving a text field) uncovers the bottom of the page.
  window.addEventListener('focusout', () => setTimeout(revealArrived, 300));
}

/** Watches for waiting pieces coming into view (the check above decides). */
function watch(el: HTMLElement) {
  if (!firstLoadDone && el.getBoundingClientRect().top < window.innerHeight * 1.6) eager.add(el);
  observer ??= new IntersectionObserver(
    (entries) => entries.some((e) => e.isIntersecting) && revealArrived(),
  );
  observer.observe(el);
  listenForArrivals();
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
    // Hide instantly (no fade-out), then fade in from there.
    el.style.transition = 'none';
    el.style.transitionDelay = '';
    el.dataset.reveal = 'hidden';
  });
  void document.body.offsetHeight;
  els.forEach((el) => (el.style.transition = ''));
  const onScreen = els.filter(isOnScreen);
  els.filter((el) => !onScreen.includes(el)).forEach(watch);
  onScreen.forEach((el) => replaying.add(el));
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

// A category link was clicked (to this address, at this time). Switching
// category has its own animation (see categoryTransition), so the page it
// leads to doesn't fade in afresh as well.
let categoryNav: { path: string; at: number } | null = null;

/** Call when a category link is clicked: its page skips the fade-in. */
export function noReplayFor(href: string) {
  categoryNav = { path: new URL(href, location.href).pathname, at: Date.now() };
}

function cameByCategoryLink() {
  const nav = categoryNav;
  categoryNav = null;
  return nav !== null && nav.path === location.pathname && Date.now() - nav.at < 5000;
}

/**
 * For a listing page: fade it in afresh when it's reached by a link within the
 * site (or Back/Forward), as post pages do, and when the logo asks to. Not
 * after a category link, which animates the switch its own way.
 */
export function useReplayRoot(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const run = (shown: boolean) => {
      const el = root.current;
      if (!(replayPending || shown) || !el || el.offsetParent === null) return;
      replayPending = false;
      replayReveal(el);
    };
    // The page has just appeared (on a first load it fades in already).
    run(!isFirstLoad() && !cameByCategoryLink());
    const onRequest = () => run(false);
    window.addEventListener('reveal-replay', onRequest);
    return () => window.removeEventListener('reveal-replay', onRequest);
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
      (firstLoadDone && !liveUpdate && isOnScreen(el))
    ) {
      el.dataset.reveal = 'instant';
      return;
    }
    let watching = false;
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
      watch(el);
      watching = true;
    }
    // Anything appearing more than a moment after the first load comes from
    // navigating within the site.
    if (!firstLoadDone) setTimeout(() => (firstLoadDone = true), 1000);
    return () => {
      if (watching) observer?.unobserve(el);
    };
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
