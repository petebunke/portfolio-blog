'use client';

import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import { CARD_CLIPS, CARD_SHIFTS } from './profileDeckShapes';

const SIX = 'https://petebunke.com/img/pete-bunke-six.webp';
const SINGLE = 'https://petebunke.com/img/pete-bunke-single.webp';

// Timings, in milliseconds.
const SLIDE = 700; // the cards sliding together or apart
const FADE = 350; // the cards and the single portrait cross-fading
const ease = 'cubic-bezier(0.65, 0, 0.35, 1)';
// Where the single portrait sits: from here to the right edge (fraction of the width).
const SQUARE_LEFT = 0.6517;

/**
 * The header illustration. Hover over it (or tap it on a phone) and the six
 * profiles slide right and stack like a deck of cards against the right
 * edge, then become the single portrait; move away (or tap again) and it plays in reverse.
 *
 * start="spread" (default) starts as the six profiles; start="stacked" starts
 * as the single portrait and splays out into the six on hover or tap.
 */
export default function ProfileDeck({ start = 'spread' }: { start?: 'spread' | 'stacked' }) {
  const [active, setActive] = useState(false);
  // True once the stack has finished turning into the single portrait. Then
  // only the portrait's own square responds to the pointer, not the whole
  // six-profile rectangle.
  const [settled, setSettled] = useState(start === 'stacked');
  // Mice use hover; touch screens and pens use taps.
  const pointer = useRef('mouse');
  // After the mouse leaves the portrait's square and the deck spreads out
  // again, wait until it leaves the whole illustration before hovering can
  // stack it again (otherwise it would stack right back under the mouse).
  const armed = useRef(true);
  const stacked = start === 'spread' ? active : !active;
  const square = stacked && settled;

  const set = (a: boolean) => {
    setActive(a);
    setSettled(false);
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
        userSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        // The drawing's white background blends into the page's background.
        mixBlendMode: 'multiply',
        '& img': {
          position: 'absolute',
          display: 'block',
          pointerEvents: 'none',
          WebkitUserDrag: 'none',
        },
        // The area that responds to the pointer (shows the hand cursor).
        '& .hit': { position: 'absolute', inset: 0, cursor: 'pointer' },
        '&[data-square="true"] .hit': { left: `${SQUARE_LEFT * 100}%` },
        // Spread out (also how the cards move when opening): the back cards fade
        // in and the portrait fades out over the front figure, then the cards
        // slide apart.
        '& .card': {
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 1,
          transition: `transform ${SLIDE}ms ${ease} ${FADE - 100}ms, opacity ${FADE}ms ease`,
        },
        '& .card.front': { transition: `transform ${SLIDE}ms ${ease} ${FADE - 100}ms` },
        // The single portrait, sized and placed where the front figure ends
        // up: against the right edge.
        '& .single': {
          left: `${SQUARE_LEFT * 100}%`,
          top: '-0.59%',
          width: '35.08%',
          height: 'auto',
          opacity: 0,
          transition: `opacity ${FADE}ms ease`,
        },

        // Stacked (and how it moves when closing): the front figure slides right
        // over the others, gathering them into a stack at the right edge, then
        // the single portrait fades in on top of it. The front figure stays
        // solid underneath until the portrait has fully appeared, so the
        // drawing never goes lighter halfway through the fade.
        '&[data-stacked="true"]': {
          '& .card': {
            opacity: 0,
            transition: `transform ${SLIDE}ms ${ease}, opacity ${FADE}ms ease ${SLIDE - 200}ms`,
          },
          '& .card.front': {
            transition: `transform ${SLIDE}ms ${ease}, opacity 0ms linear ${SLIDE - 100 + FADE}ms`,
          },
          '& .single': { opacity: 1, transition: `opacity ${FADE}ms ease ${SLIDE - 100}ms` },
        },

        // Reduced motion: a quick cross-fade, no sliding.
        '@media (prefers-reduced-motion: reduce)': {
          '& .card, &[data-stacked="true"] .card': {
            transform: 'none !important',
            transition: 'opacity 250ms ease !important',
          },
          '& .card.front': { transition: 'none !important' },
          '&[data-stacked="true"] .card.front': {
            transition: 'opacity 0ms linear 250ms !important',
          },
          '& .single, &[data-stacked="true"] .single': {
            transition: 'opacity 250ms ease !important',
          },
        },
      }}
    >
      {/* Back cards first, so each sits under the one in front of it. */}
      {CARD_CLIPS.map((_, k) => k)
        .reverse()
        .map((k) => (
          <Box
            component="img"
            key={k}
            className={k === 0 ? 'card front' : 'card'}
            src={SIX}
            alt=""
            width={1200}
            height={510}
            draggable={false}
            style={{
              clipPath: CARD_CLIPS[k],
              // Stacked, each card has slid right until it meets the right edge.
              transform: stacked ? `translateX(${CARD_SHIFTS[k]}%)` : undefined,
            }}
          />
        ))}
      <Box
        component="img"
        className="single"
        src={SINGLE}
        alt=""
        width={421}
        height={520}
        draggable={false}

        onTransitionEnd={(e) => e.propertyName === 'opacity' && setSettled(stacked)}
      />
      <div className="hit" />
    </Box>
  );
}
