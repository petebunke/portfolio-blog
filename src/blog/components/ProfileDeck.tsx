'use client';

import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import { CARD_CLIPS, CARD_SHIFTS } from './profileDeckShapes';

const SIX = 'https://petebunke.com/img/pete-bunke-six.webp';
const SINGLE = 'https://petebunke.com/img/pete-bunke-single.webp';

// Timings, in milliseconds.
const SLIDE = 750; // the cards sliding together or apart
const FADE = 200; // the back cards fading out as they finish stacking
// An even ease-in-out: eases in and out by the same amount. Curves with a long
// gentle finish spend their last ~40% creeping a pixel or so per frame, which
// reads as the drawing ticking into place rather than gliding.
const ease = 'cubic-bezier(0.45, 0, 0.55, 1)';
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
  // True once the deck has finished stacking. Then
  // only the portrait's own square responds to the pointer, not the whole
  // six-profile rectangle.
  const [settled, setSettled] = useState(start === 'stacked');
  // Mice use hover; touch screens and pens use taps.
  const pointer = useRef('mouse');
  // After the mouse leaves the portrait's square and the deck spreads out
  // again, wait until it leaves the whole illustration before hovering can
  // stack it again (otherwise it would stack right back under the mouse).
  const armed = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stacked = start === 'spread' ? active : !active;
  const square = stacked && settled;

  const set = (a: boolean) => {
    setActive(a);
    setSettled(false);
    clearTimeout(timer.current);
    const willStack = start === 'spread' ? a : !a;
    if (willStack) timer.current = setTimeout(() => setSettled(true), SLIDE);
  };
  // Whether the pointer is over the part that currently responds to it.
  const inside = (e: React.PointerEvent | React.MouseEvent) => {
    if (!square) return true;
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
      data-square={square}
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
        '& .hit': { position: 'absolute', inset: 0, cursor: 'pointer' },
        '&[data-square="true"] .hit': { left: `${SQUARE_LEFT * 100}%` },
        // Spread out (also how the cards move when opening): the back cards
        // fade back in as everything slides apart.
        '& .card': {
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 1,
          transition: `transform ${SLIDE}ms ${ease}, opacity ${FADE}ms ease`,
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
        // edge. The back cards end hidden behind it, and fade out just as they
        // arrive so no stray edge is left peeking out.
        '&[data-stacked="true"] .card': {
          opacity: 0,
          transition: `transform ${SLIDE}ms ${ease}, opacity ${FADE}ms ease ${SLIDE - FADE}ms`,
        },

        // Reduced motion: no sliding; the back cards fade and the portrait
        // moves straight to its spot.
        '@media (prefers-reduced-motion: reduce)': {
          '& .card, &[data-stacked="true"] .card': {
            transform: 'none !important',
            transition: `opacity ${FADE}ms ease !important`,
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
