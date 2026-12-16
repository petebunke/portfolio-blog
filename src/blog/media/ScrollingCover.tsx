'use client';

import { useCallback, useState } from 'react';
import CardMedia from '@mui/material/CardMedia';

// How fast a tall screenshot scrolls past on hover, in pixels per second.
const SPEED = 450;
// The longest a scroll may take, in seconds.
const MAX_SECONDS = 8;

/**
 * A card image cropped from the top. With `scroll` on, hovering the card
 * scrolls smoothly down to the bottom of the image, and it slides back to the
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

  const measure = useCallback(
    (img: HTMLImageElement | null) => {
      if (!scroll || !img || !img.complete || !img.naturalWidth) return;
      const shownHeight = (img.clientWidth * img.naturalHeight) / img.naturalWidth;
      const distance = Math.max(0, shownHeight - img.clientHeight);
      setDuration(Math.min(MAX_SECONDS, Math.max(1, distance / SPEED)));
    },
    [scroll],
  );

  return (
    <CardMedia
      component="img"
      alt={alt}
      image={src}
      // Measure when the image loads, or right away if the browser already
      // had it (then the load event can fire before the page is interactive).
      ref={measure}
      onLoad={(e: React.SyntheticEvent<HTMLImageElement>) => measure(e.currentTarget)}
      sx={{
        aspectRatio: '16 / 9',
        objectFit: 'cover',
        borderBottom: '1px solid',
        borderColor: 'divider',
        ...(scroll && {
          objectPosition: 'top',
          // Going back up when the mouse leaves is quick.
          transition: 'object-position 0.6s ease',
          // The whole card is the hover target, not just the image.
          '.MuiCard-root:hover &': {
            objectPosition: 'bottom',
            transition: `object-position ${duration}s ease-in-out`,
          },
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
            '.MuiCard-root:hover &': { transition: 'none' },
          },
        }),
      }}
    />
  );
}
