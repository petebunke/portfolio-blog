// The animation when switching between "All categories" and a category.
//
// The category links mark their navigation with the CATEGORY_NAV type. Parts
// of the page wrapped in React's <ViewTransition> react only to that type, so
// other navigations (like opening a post) stay instant. The browser does the
// animating (the View Transitions API); browsers without it just switch pages.

import { gray } from '@/shared-theme/themePrimitives';

export const CATEGORY_NAV = 'category-nav';

/** Only animate when the navigation is a category switch. */
export function onCategoryNav(className: string) {
  return { [CATEGORY_NAV]: className, default: 'none' };
}

// Cards fade in one after another, this far apart.
const STAGGER_MS = 45;
const STAGGERED = 10;

const ease = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
// The category row: quick, decisive, settles softly.
const ROW_MS = '380ms';
const rowEase = 'cubic-bezier(0.32, 0.72, 0, 1)';

/** CSS for the animations, added to the page once (see BlogLayout). */
export const categoryTransitionStyles = {
  // Clicks during the short animation still reach the page.
  '::view-transition': { pointerEvents: 'none' },

  // The highlighted category pill glides to the newly chosen category, in
  // step with the labels (so it never drifts off the row) and without a
  // bounce. It's one solid shape the whole way: no crossfade, no ghost.
  // The moving pill is drawn by the browser at its in-between size, instead of
  // stretching a picture of it, so its rounded ends never squash.
  '::view-transition-group(.vt-pill)': {
    zIndex: 1,
    animationDuration: ROW_MS,
    animationTimingFunction: rowEase,
    boxSizing: 'border-box',
    borderRadius: '999px',
    border: `1px solid ${gray[200]}`,
    backgroundColor: gray[100],
  },
  '::view-transition-old(.vt-pill), ::view-transition-new(.vt-pill)': { display: 'none' },

  // Category labels and the search box glide with the row, above the pill.
  '::view-transition-group(.vt-chip)': {
    zIndex: 2,
    animationDuration: ROW_MS,
    animationTimingFunction: rowEase,
  },

  // Cards in both lists slide to their new place, softly blurred mid-flight.
  '::view-transition-group(.vt-card-move)': {
    animationDuration: '550ms',
    animationTimingFunction: ease,
  },
  '::view-transition-image-pair(.vt-card-move)': { animationName: 'vt-soft-blur' },

  // Everything leaving fades out quickly, sinking slightly.
  '::view-transition-old(.vt-out)': {
    animation: `200ms ease-in both vt-fade-out`,
  },

  // Everything arriving rises into place and comes into focus.
  ...Object.fromEntries(
    Array.from({ length: STAGGERED }, (_, i) => [
      `::view-transition-new(.vt-in-${i})`,
      { animation: `450ms ${ease} ${150 + i * STAGGER_MS}ms both vt-fade-in` },
    ]),
  ),

  '@keyframes vt-fade-out': {
    to: { opacity: 0, transform: 'scale(0.98) translateY(6px)', filter: 'blur(4px)' },
  },
  '@keyframes vt-fade-in': {
    from: { opacity: 0, transform: 'translateY(18px)', filter: 'blur(6px)' },
  },
  '@keyframes vt-soft-blur': {
    '40%': { filter: 'blur(2px)' },
  },

  '@media (prefers-reduced-motion: reduce)': {
    '::view-transition-old(*), ::view-transition-new(*), ::view-transition-group(*)': {
      animationDuration: '0s !important',
      animationDelay: '0s !important',
    },
  },
};

/** Class for the nth item arriving (later items wait a little longer). */
export function enterClass(index: number) {
  return `vt-in-${Math.min(index, STAGGERED - 1)}`;
}

/** A safe view-transition name for a post's card. */
export function cardName(postId: string) {
  return `card-${postId.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}
