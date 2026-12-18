'use client';

import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import { CARD_CLIPS, CARD_STEP } from './profileDeckShapes';

const SIX = '/profile/six.webp';
const SINGLE = '/profile/single.webp';

// Timings, in milliseconds.
const SLIDE = 700; // the cards sliding together or apart
const FADE = 350; // the front figure and the single portrait cross-fading
const ease = 'cubic-bezier(0.65, 0, 0.35, 1)';

/**
 * The header illustration. Hover over it (or tap it on a phone) and the six
 * profiles slide together like a deck of cards, then become the single
 * portrait; move away (or tap again) and it plays in reverse.
 *
 * start="spread" (default) starts as the six profiles; start="stacked" starts
 * as the single portrait and splays out into the six on hover or tap.
 */
export default function ProfileDeck({ start = 'spread' }: { start?: 'spread' | 'stacked' }) {
  const [active, setActive] = useState(false);
  // Mice use hover; touch screens and pens use taps.
  const pointer = useRef('mouse');
  const stacked = start === 'spread' ? active : !active;

  return (
    <Box
      aria-hidden
      data-stacked={stacked}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(false)}
      onClick={() => pointer.current !== 'mouse' && setActive((a) => !a)}
      sx={{
        position: 'relative',
        width: { xs: '100%', md: 350 },
        maxWidth: 366,
        aspectRatio: '2000 / 857',
        flexShrink: 0,
        cursor: 'pointer',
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
        // Spread out (also how the cards move when opening): the portrait fades
        // out, then the cards slide apart.
        '& .card': {
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 1,
          transition: `transform ${SLIDE}ms ${ease} ${FADE - 100}ms, opacity 0ms linear ${FADE - 100}ms`,
        },
        '& .card.front': { transition: `opacity ${FADE}ms ease` },
        // The single portrait, sized and placed so its face lines up with the
        // front figure's.
        '& .single': {
          left: '0.13%',
          top: '-0.97%',
          width: '34.71%',
          height: 'auto',
          opacity: 0,
          transition: `opacity ${FADE}ms ease`,
        },

        // Stacked (and how it moves when closing): the cards slide behind the
        // front figure, then it fades into the single portrait.
        '&[data-stacked="true"]': {
          '& .card': {
            opacity: 0,
            transition: `transform ${SLIDE}ms ${ease}, opacity 0ms linear ${SLIDE}ms`,
          },
          '& .card.front': { transition: `opacity ${FADE}ms ease ${SLIDE - 50}ms` },
          '& .single': { opacity: 1, transition: `opacity ${FADE}ms ease ${SLIDE - 100}ms` },
        },

        // Reduced motion: a quick cross-fade, no sliding.
        '@media (prefers-reduced-motion: reduce)': {
          '& .card, &[data-stacked="true"] .card': {
            transform: 'none !important',
            transition: 'opacity 250ms ease !important',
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
            height={514}
            draggable={false}
            style={{
              clipPath: CARD_CLIPS[k],
              // Slid all the way left, each figure sits exactly behind the front one.
              transform: stacked ? `translateX(-${CARD_STEP * k}%)` : undefined,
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
      />
    </Box>
  );
}
