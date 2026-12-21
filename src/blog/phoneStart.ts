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
      const inCategoryRow = link.closest('nav[aria-label="Blog categories"]') !== null;
      const kind = url.pathname.startsWith('/tag/')
        ? 'tag'
        : url.pathname.startsWith('/category/') || (url.pathname === '/' && inCategoryRow)
          ? 'category'
          : null;
      picked = kind ? { kind, path: url.pathname, at: Date.now() } : null;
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
    if (pick.path !== location.pathname || Date.now() - pick.at > 5000) return;
    if (location.hash || !window.matchMedia(PHONE).matches) return;

    if (pick.kind === 'tag') {
      const heading = el.querySelector('h1');
      if (!heading) return;
      const top = pageTop(heading) - TAG_HEADING_GAP;
      window.scrollTo({ top, behavior: 'instant' });
    } else {
      const row = Array.from(
        el.querySelectorAll<HTMLElement>('nav[aria-label="Blog categories"]'),
      ).find((nav) => nav.offsetParent !== null);
      if (!row) return;
      const top = pageTop(row) - CATEGORY_ROW_GAP;
      // After the page has been drawn where it starts, so the scroll shows.
      requestAnimationFrame(() => window.scrollTo({ top, behavior: 'smooth' }));
    }
  }, [root]);
}
