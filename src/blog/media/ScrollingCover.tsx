'use client';

import { useState } from 'react';
import CardMedia from '@mui/material/CardMedia';

// How fast a tall screenshot scrolls past on hover, in pixels per second.
const SPEED = 250;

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
  const [duration, setDuration] = useState(4);

  return (
    <CardMedia
      component="img"
      alt={alt}
      image={src}
      onLoad={(e: React.SyntheticEvent<HTMLImageElement>) => {
        if (!scroll) return;
        const img = e.currentTarget;
        const shownHeight = (img.clientWidth * img.naturalHeight) / img.naturalWidth;
        const distance = Math.max(0, shownHeight - img.clientHeight);
        setDuration(Math.min(15, Math.max(1, distance / SPEED)));
      }}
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
