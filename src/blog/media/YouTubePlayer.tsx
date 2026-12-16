'use client';

import { useLayoutEffect, useState } from 'react';
import Box from '@mui/material/Box';
import { youtubeThumbnail } from '@/lib/youtube';

/**
 * A YouTube video shown as its thumbnail with a play button. The real player
 * only loads when clicked, which keeps the page fast.
 */
export default function YouTubePlayer({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  // Not every video has a full-size thumbnail; fall back to the smaller one.
  const [thumb, setThumb] = useState(youtubeThumbnail(id));

  // Next.js keeps recently visited pages alive in the background so they
  // come back instantly. Stop the video when its page is hidden, so it doesn't
  // keep playing (or start again) on the page you went to.
  useLayoutEffect(() => {
    return () => setPlaying(false);
  }, []);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        aspectRatio: '16 / 9',
        borderRadius: 2,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'common.black',
      }}
    >
      {playing ? (
        <Box
          component="iframe"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
      ) : (
        <Box
          component="button"
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${title}`}
          sx={{
            position: 'absolute',
            inset: 0,
            p: 0,
            border: 0,
            cursor: 'pointer',
            bgcolor: 'transparent',
            '&:hover .play, &:focus-visible .play': { bgcolor: '#ff0033', opacity: 1 },
            '&:focus-visible': {
              outline: '3px solid',
              outlineColor: 'primary.main',
              outlineOffset: -3,
            },
          }}
        >
          <Box
            component="img"
            src={thumb}
            alt=""
            onLoad={(e) => {
              // A missing full-size thumbnail comes back as a tiny 120px placeholder.
              if (e.currentTarget.naturalWidth <= 120 && !thumb.includes('hqdefault')) {
                setThumb(youtubeThumbnail(id, 'hqdefault'));
              }
            }}
            onError={() => setThumb(youtubeThumbnail(id, 'hqdefault'))}
            sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          {/* Play button */}
          <Box
            className="play"
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: { xs: 56, md: 72 },
              height: { xs: 40, md: 50 },
              borderRadius: { xs: '12px', md: '14px' },
              bgcolor: 'rgba(23, 23, 23, 0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.2s',
            }}
          >
            <Box
              component="svg"
              viewBox="0 0 24 24"
              aria-hidden
              sx={{ width: { xs: 22, md: 28 }, height: { xs: 22, md: 28 }, fill: '#fff' }}
            >
              <path d="M8 5v14l11-7z" />
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
