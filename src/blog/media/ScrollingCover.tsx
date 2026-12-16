'use client';

import { useCallback, useState } from 'react';
import Box from '@mui/material/Box';
import CardMedia from '@mui/material/CardMedia';

// How fast a tall screenshot scrolls past on hover, in pixels per second.
const SPEED = 270;
// The longest a scroll may take, in seconds.
const MAX_SECONDS = 8;

const frameSx = {
  aspectRatio: '16 / 9',
  borderBottom: '1px solid',
  borderColor: 'divider',
} as const;

/**
 * A card image. With `scroll` on, it's shown from the top, and hovering the
 * card scrolls smoothly down to the bottom of the image; it slides back to the
 * top when the mouse leaves. Meant for tall, full-page website screenshots.
 */
export default function ScrollingCover({
  src,
  alt,
  scroll,
}: {
  src: string;
  alt: string;
  scroll: boolean;
}) {
  // Seconds needed to scroll the whole image, measured once it has loaded.
  const [duration, setDuration] = useState(3);
  // An image barely taller than the card would only twitch, so it doesn't
  // scroll unless there's a real page's worth below the fold.
  const [tallEnough, setTallEnough] = useState(true);

  // Measure when the image loads, or right away if the browser already had it
  // (then the load event can fire before the page is interactive).
  const measure = useCallback((img: HTMLImageElement | null) => {
    if (!img || !img.complete || !img.naturalWidth) return;
    const frame = img.parentElement;
    if (!frame) return;
    const distance = Math.max(0, img.offsetHeight - frame.clientHeight);
    setTallEnough(distance > frame.clientHeight * 0.5);
    setDuration(Math.min(MAX_SECONDS, Math.max(1, distance / SPEED)));
  }, []);

  if (!scroll) {
    return (
      <CardMedia component="img" alt={alt} image={src} sx={{ ...frameSx, objectFit: 'cover' }} />
    );
  }

  return (
    <Box sx={{ ...frameSx, position: 'relative', overflow: 'hidden' }}>
      <Box
        component="img"
        alt={alt}
        src={src}
        ref={measure}
        onLoad={(e: React.SyntheticEvent<HTMLImageElement>) => measure(e.currentTarget)}
        sx={{
          // Full width, natural height, pinned to the top of the frame.
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: 'auto',
          // An image that isn't taller than the frame still fills it.
          minHeight: '100%',
          objectFit: 'cover',
          objectPosition: 'top',
          display: 'block',
          // Going back up when the mouse leaves is quick.
          transition: 'top 0.6s ease, transform 0.6s ease',
          // On hover, line the image's bottom up with the frame's bottom:
          // move it down by the frame's height, then up by its own height.
          '.MuiCard-root:hover &': tallEnough
            ? {
                top: '100%',
                transform: 'translateY(-100%)',
                transition: `top ${duration}s ease-in-out, transform ${duration}s ease-in-out`,
              }
            : undefined,
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
            '.MuiCard-root:hover &': { transition: 'none' },
          },
        }}
      />
    </Box>
  );
}
