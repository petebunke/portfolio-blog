'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { imageUrl } from '@/lib/format';
import { youtubeId } from '@/lib/youtube';
import YouTubePlayer from '../media/YouTubePlayer';
import type { Post } from '@/lib/types';

/** The top of a post page: category, title, summary and cover image. */
export default function PostMasthead({ post }: { post: Post }) {
  const cover = imageUrl(post.coverImageUrl, 2000);
  const videoId = youtubeId(post.videoUrl);

  return (
    <Box component="header" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ maxWidth: 800, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {post.category && (
          <Box>
            <Chip
              component={NextLink}
              href={`/category/${post.category.slug}`}
              clickable
              size="small"
              label={post.category.title}
            />
          </Box>
        )}
        <Typography variant="h1" sx={{ fontSize: { xs: '2.25rem', md: '3rem' } }}>
          {post.title}
        </Typography>
        {post.excerpt && (
          <Typography variant="h6" component="p" sx={{ color: 'text.secondary', fontWeight: 400 }}>
            {post.excerpt}
          </Typography>
        )}
      </Box>
      {videoId ? (
        <YouTubePlayer id={videoId} title={post.title} />
      ) : (
        cover && (
          <Box
            component="img"
            src={cover}
            alt={post.coverImageAlt ?? ''}
            sx={{
              width: '100%',
              aspectRatio: { xs: '16 / 9', md: '21 / 9' },
              objectFit: 'cover',
              // Tall website screenshots show their top.
              objectPosition: post.scrollCover ? 'top' : 'center',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              display: 'block',
            }}
          />
        )
      )}
    </Box>
  );
}
