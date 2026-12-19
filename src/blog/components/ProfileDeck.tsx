'use client';

import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import { CARD_CLIPS, CARD_SHIFTS } from './profileDeckShapes';

const SIX = 'https://petebunke.com/img/pete-bunke-six.webp';
const SINGLE = 'https://petebunke.com/img/pete-bunke-single.webp';

// Timings, in milliseconds.
const SLIDE = 700; // the cards sliding together or apart
const FADE = 250; // the back cards fading out as they finish stacking
// The back cards finish fading this long before the slide ends, so the last,
// slowest frames move only the portrait (nothing else left to draw).
const FADE_EARLY = 150;
const FADE_DELAY = SLIDE - FADE - FADE_EARLY;
// Starts moving right away and settles gently (a steeper ease-in sat almost
// still for the first ~170 ms, which read as lag).
const ease = 'cubic-bezier(0.4, 0, 0.2, 1)';
// The front figure is the single portrait image, whole and uncut. These place
// it exactly over the front figure in the six-profile drawing (percent of the
// drawing's size).
const FRONT_LEFT = -0.5;
const FRONT_TOP = -0.59;
const FRONT_WIDTH = 35.08;
// Where the portrait ends up: from here to the right edge (fraction of the width).
const SQUARE_LEFT = (FRONT_LEFT + CARD_SHIFTS[0]) / 100;

/**
 * The header illustration. Hover over it (or tap it on a phone) and the front
 * portrait slides right, gathering the other five behind it like a deck of
 * cards against the right edge; move away (or tap again) and it plays in
 * reverse.
 *
 * start="spread" (default) starts as the six profiles; start="stacked" starts
 * as the single portrait and splays out into the six on hover or tap.
 */
export default function ProfileDeck({ start = 'spread' }: { start?: 'spread' | 'stacked' }) {
  const [active, setActive] = useState(false);
  // When the deck last started stacking. Once it has finished, only the
  // portrait's own square responds to the pointer, not the whole six-profile
  // rectangle. Kept out of React state so nothing re-renders as the slide ends.
  const stackedAt = useRef(start === 'stacked' ? -Infinity : Infinity);
  // Mice use hover; touch screens and pens use taps.
  const pointer = useRef('mouse');
  // After the mouse leaves the portrait's square and the deck spreads out
  // again, wait until it leaves the whole illustration before hovering can
  // stack it again (otherwise it would stack right back under the mouse).
  const armed = useRef(true);
  const stacked = start === 'spread' ? active : !active;

  const set = (a: boolean) => {
    setActive(a);
    const willStack = start === 'spread' ? a : !a;
    stackedAt.current = willStack ? performance.now() : Infinity;
  };
  // Whether the pointer is over the part that currently responds to it.
  const inside = (e: React.PointerEvent | React.MouseEvent) => {
    if (performance.now() - stackedAt.current < SLIDE) return true;
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientX >= r.left + r.width * SQUARE_LEFT;
  };
  const onMouseMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const over = inside(e);
    if (over && !active && armed.current) set(true);
    else if (!over && active) {
      set(false);
      armed.current = false;
    }
  };

  return (
    <Box
      aria-hidden
      data-stacked={stacked}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onPointerEnter={onMouseMove}
      onPointerMove={onMouseMove}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return;
        armed.current = true;
        if (active) set(false);
      }}
      onClick={(e) => pointer.current !== 'mouse' && inside(e) && set(!active)}
      sx={{
        position: 'relative',
        width: { xs: '100%', md: 350 },
        maxWidth: 366,
        aspectRatio: '1200 / 510',
        flexShrink: 0,
        // Keep the sliding cards' (clipped-away) image boxes from counting as
        // page content: without this the page grows wider on every frame of the
        // animation, and the browser re-lays out and repaints the whole page.
        overflow: 'clip',
        userSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        // The drawing's white background blends into the page's background.
        mixBlendMode: 'multiply',
        '& img': {
          position: 'absolute',
          display: 'block',
          pointerEvents: 'none',
          WebkitUserDrag: 'none',
          // Give each image its own GPU layer up front, so the slide starts on
          // the very first frame instead of after the browser sets layers up.
          willChange: 'transform, opacity',
        },
        // The area that responds to the pointer (shows the hand cursor).
        // It shrinks to the portrait's square once the deck has stacked. Done
        // with a delayed transform rather than a re-render, so no layout or
        // paint lands on the animation's last frames.
        '& .hit': {
          position: 'absolute',
          inset: 0,
          cursor: 'pointer',
          transformOrigin: 'right',
          transition: 'transform 0s',
        },
        '&[data-stacked="true"] .hit': {
          transform: `scaleX(${1 - SQUARE_LEFT})`,
          transition: `transform 0s linear ${SLIDE}ms`,
        },
        // Spread out (also how the cards move when opening): the back cards
        // fade back in as everything slides apart.
        '& .card': {
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 1,
          visibility: 'visible',
          transition: `transform ${SLIDE}ms ${ease}, opacity ${FADE}ms ease, visibility 0s`,
        },
        '& .front': {
          left: `${FRONT_LEFT}%`,
          top: `${FRONT_TOP}%`,
          width: `${FRONT_WIDTH}%`,
          height: 'auto',
          transition: `transform ${SLIDE}ms ${ease}`,
        },

        // Stacked (and how it moves when closing): the front portrait slides
        // right over the others, gathering them behind it against the right
        // edge. The back cards fade out as they arrive so no stray edge is left
        // peeking out, then are hidden outright so the browser stops drawing
        // them, all before the slide's slow final frames.
        '&[data-stacked="true"] .card': {
          opacity: 0,
          visibility: 'hidden',
          transition: `transform ${SLIDE}ms ${ease}, opacity ${FADE}ms ease ${FADE_DELAY}ms, visibility 0s linear ${FADE_DELAY + FADE}ms`,
        },

        // Reduced motion: no sliding; the back cards fade and the portrait
        // moves straight to its spot.
        '@media (prefers-reduced-motion: reduce)': {
          '& .card': {
            transform: 'none !important',
            transition: `opacity ${FADE}ms ease, visibility 0s !important`,
          },
          '&[data-stacked="true"] .card': {
            transition: `opacity ${FADE}ms ease, visibility 0s linear ${FADE}ms !important`,
          },
          '& .front': { transition: 'none !important' },
        },
      }}
    >
      {/* Back cards first, so each sits under the one in front of it. */}
      {CARD_CLIPS.map((_, i) => i + 1)
        .reverse()
        .map((k) => (
          <Box
            component="img"
            key={k}
            className="card"
            src={SIX}
            alt=""
            width={1200}
            height={510}
            draggable={false}
            style={{
              clipPath: CARD_CLIPS[k - 1],
              transform: stacked ? `translateX(${CARD_SHIFTS[k]}%)` : undefined,
            }}
          />
        ))}
      <Box
        component="img"
        className="front"
        src={SINGLE}
        alt=""
        width={421}
        height={520}
        draggable={false}
        style={{
          // translateX percentages are of the portrait's own width.
          transform: stacked ? `translateX(${(CARD_SHIFTS[0] / FRONT_WIDTH) * 100}%)` : undefined,
        }}
      />
      <div className="hit" />
    </Box>
  );
}
