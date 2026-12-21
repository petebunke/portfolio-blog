'use client';

import { useEffect, type RefObject } from 'react';

// On phones, a listing page reached by picking a category or a tag starts
// where its content does, skipping the site header (as post pages do):
//
// - A category (a link in the category row): the page scrolls smoothly down
//   until the category row is near the top, with the title and cards under it.
// - A tag: the tag page opens already scrolled to its "#Tag" heading.
//
// Other ways of arriving (Back, the logo, a typed address) start at the top.

const PHONE = '(max-width: 599.95px)';
// Distance from the top of the screen.
const CATEGORY_ROW_GAP = 32;
const TAG_HEADING_GAP = 12;

// Where an element sits on the page, ignoring the offset of a fade-in that
// hasn't run yet (offsetTop leaves out transforms).
function pageTop(el: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop;
  }
  return top;
}

type Pick = { kind: 'category' | 'tag'; path: string; at: number };
let picked: Pick | null = null;

// How far the category row was scrolled sideways when one of its links was
// clicked, so the next page's row can start there (see FilterBar).
let rowScroll: { left: number; path: string; at: number } | null = null;

/** The clicked category row's sideways scroll, if it led to this page. */
export function takeRowScroll() {
  const saved = rowScroll;
  rowScroll = null;
  return saved && saved.path === location.pathname && Date.now() - saved.at < 5000
    ? saved.left
    : null;
}

// Runs once the category switch animation (the pill and labels gliding
// sideways) has finished. That animation is drawn on top of the page, pinned
// to the screen, so scrolling the page during it would leave the labels
// floating where the row used to be. (Safari keeps finished animations in
// the list, so only ones still playing count.)
function afterCategoryAnimation(then: () => void) {
  const started = performance.now();
  const check = () => {
    const busy = document
      .getAnimations()
      .some(
        (a) =>
          a.playState === 'running' &&
          ((a.effect as KeyframeEffect | null)?.pseudoElement ?? '').startsWith(
            '::view-transition',
          ),
      );
    if (busy && performance.now() - started < 1000) requestAnimationFrame(check);
    else then();
  };
  requestAnimationFrame(check);
}

// While a category switch is under way on a phone, the page stays exactly
// where it was. Safari can otherwise jump to the top for a moment as one
// page is swapped for the next (and then has to scroll back down). The page
// is also kept at least as tall as it was, so it can't be cut short.
let hold: { y: number; until: number } | null = null;
let holdTimer: ReturnType<typeof setTimeout> | undefined;

function holdScroll() {
  const html = document.documentElement;
  hold = { y: window.scrollY, until: performance.now() + 2000 };
  html.style.minHeight = `${html.scrollHeight}px`;
  clearTimeout(holdTimer);
  holdTimer = setTimeout(releaseScroll, 2000);
}

function releaseScroll() {
  hold = null;
  clearTimeout(holdTimer);
  // Once the page has settled where it's going.
  holdTimer = setTimeout(() => {
    if (!hold) document.documentElement.style.minHeight = '';
  }, 1000);
}

if (typeof window !== 'undefined') {
  window.addEventListener('scroll', () => {
    if (!hold) return;
    if (performance.now() > hold.until) return releaseScroll();
    if (Math.abs(window.scrollY - hold.y) > 1)
      window.scrollTo({ top: hold.y, behavior: 'instant' });
  });
}

function scrollToRow(row: HTMLElement, behavior: ScrollBehavior) {
  const top = pageTop(row) - CATEGORY_ROW_GAP;
  window.scrollTo({ top, behavior });
}

// Calls `then` once a smooth scroll has come to rest.
function whenScrollStops(then: () => void) {
  const started = performance.now();
  let last = window.scrollY;
  let still = 0;
  const check = () => {
    still = Math.abs(window.scrollY - last) < 0.5 ? still + 1 : 0;
    last = window.scrollY;
    if (still >= 3 || performance.now() - started > 1200) then();
    else requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
}

// A category link whose click was put off until the page had scrolled to the
// row: the second, real click goes straight through.
let deferred: HTMLAnchorElement | null = null;

if (typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.('a');
      if (!link || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return;
      const row = link.closest<HTMLElement>('nav[aria-label="Blog categories"]');
      // On phones, picking another category first scrolls the page down to
      // the category row, then switches category (the pill glides sideways),
      // so the page moves one way at a time.
      if (
        row &&
        link !== deferred &&
        url.pathname !== location.pathname &&
        window.matchMedia(PHONE).matches &&
        Math.abs(window.scrollY - (pageTop(row) - CATEGORY_ROW_GAP)) > 2
      ) {
        event.preventDefault();
        event.stopPropagation();
        scrollToRow(row, 'smooth');
        whenScrollStops(() => {
          deferred = link;
          link.click();
        });
        return;
      }
      deferred = null;
      const inCategoryRow = row !== null;
      rowScroll = row ? { left: row.scrollLeft, path: url.pathname, at: Date.now() } : null;
      const kind = url.pathname.startsWith('/tag/')
        ? 'tag'
        : url.pathname.startsWith('/category/') || (url.pathname === '/' && inCategoryRow)
          ? 'category'
          : null;
      picked = kind ? { kind, path: url.pathname, at: Date.now() } : null;
      if (
        kind === 'category' &&
        url.pathname !== location.pathname &&
        window.matchMedia(PHONE).matches
      ) {
        holdScroll();
      }
      // The page you're on (e.g. "All categories" on the home page): no new
      // page appears, so scroll to the category row right away.
      if (
        kind === 'category' &&
        row &&
        url.pathname === location.pathname &&
        window.matchMedia(PHONE).matches
      ) {
        picked = null;
        scrollToRow(row, 'smooth');
      }
    },
    true,
  );
}

/**
 * For a listing page: when it was reached by picking a category or tag on a
 * phone, move to where its content starts. Call before the page's fade-ins
 * are set up (they depend on what's on screen).
 */
export function usePhoneStart(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const pick = picked;
    picked = null;
    const el = root.current;
    if (!pick || !el || el.offsetParent === null) return;
    if (pick.path !== location.pathname || Date.now() - pick.at > 5000) return releaseScroll();
    if (location.hash || !window.matchMedia(PHONE).matches) return releaseScroll();

    if (pick.kind === 'tag') {
      const heading = el.querySelector('h1');
      if (!heading) return;
      const top = pageTop(heading) - TAG_HEADING_GAP;
      window.scrollTo({ top, behavior: 'instant' });
    } else {
      const row = Array.from(
        el.querySelectorAll<HTMLElement>('nav[aria-label="Blog categories"]'),
      ).find((nav) => nav.offsetParent !== null);
      if (!row) return releaseScroll();
      // Once the row has finished gliding sideways, so it only ever moves
      // one way at a time.
      afterCategoryAnimation(() => {
        releaseScroll();
        scrollToRow(row, 'smooth');
      });
    }
  }, [root]);
}
