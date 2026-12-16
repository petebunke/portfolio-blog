'use client';

import { useRef, ViewTransition } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import { imageUrl } from '@/lib/format';
import { youtubeId, youtubeThumbnail } from '@/lib/youtube';
import ScrollingCover from '../media/ScrollingCover';
import { scrollRevealSx, useScrollReveal } from '../useScrollReveal';
import { cardName, enterClass, onCategoryNav } from '../categoryTransition';
import type { Category, PostSummary } from '@/lib/types';
import FilterBar from './FilterBar';
import type { SearchProps } from './Search';

// --- Styles from the MUI template --------------------------------------------

const CardLink = styled(NextLink)({
  display: 'block',
  height: '100%',
  color: 'inherit',
  textDecoration: 'none',
  borderRadius: 8,
  '&:focus-visible': {
    outline: '3px solid',
    outlineColor: 'hsla(210, 98%, 48%, 0.5)',
    outlineOffset: '2px',
  },
});

const StyledCard = styled(Card)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: 0,
  height: '100%',
  backgroundColor: (theme.vars || theme).palette.background.paper,
  '&:hover': {
    backgroundColor: 'transparent',
    cursor: 'pointer',
  },
}));

const StyledCardContent = styled(CardContent)({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: 16,
  flexGrow: 1,
  '&:last-child': {
    paddingBottom: 16,
  },
});

const StyledTypography = styled(Typography)({
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

// --- One card ----------------------------------------------------------------

function PostCard({ post }: { post: PostSummary }) {
  const videoId = youtubeId(post.videoUrl);
  // No cover image? Use the video's thumbnail.
  const image =
    imageUrl(post.coverImageUrl, 1200) ?? (videoId ? youtubeThumbnail(videoId, 'hqdefault') : null);

  return (
    <CardLink href={`/blog/${post.slug}`}>
      <StyledCard variant="outlined">
        {image && (
          <ScrollingCover src={image} alt={post.coverImageAlt ?? ''} scroll={post.scrollCover} />
        )}
        <StyledCardContent>
          <div>
            <Typography gutterBottom variant="caption" component="div">
              {post.category?.title}
            </Typography>
            <Typography gutterBottom variant="h6" component="h3">
              {post.title}
            </Typography>
            <StyledTypography variant="body2" gutterBottom sx={{ color: 'text.secondary' }}>
              {post.excerpt}
            </StyledTypography>
          </div>
        </StyledCardContent>
        {post.tags.length > 0 && (
          // Plain labels: the whole card is already a link, so tags can't be
          // links here. They link to their tag pages on the post page.
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, padding: '16px' }}>
            {post.tags.map((tag) => (
              <Chip key={tag.id} size="small" variant="outlined" label={`#${tag.title}`} />
            ))}
          </Box>
        )}
      </StyledCard>
    </CardLink>
  );
}

// --- The grid ----------------------------------------------------------------

/** Two rows of 2 cards, then rows of 3. */
function FeaturedGrid({ posts }: { posts: PostSummary[] }) {
  // Cards further down the page fade in as you scroll to them.
  const gridRef = useRef<HTMLDivElement>(null);
  useScrollReveal(gridRef, [posts]);

  return (
    <Grid ref={gridRef} container spacing={2} columns={12}>
      {posts.map((post, index) => (
        <Grid key={post.id} size={{ xs: 12, sm: 6, md: index < 4 ? 6 : 4 }}>
          {/* When switching category, a card on both pages glides to its new
              spot; the others fade out, and new ones rise in one by one. */}
          <ViewTransition
            name={cardName(post.id)}
            share={onCategoryNav('vt-card-move')}
            enter={onCategoryNav(enterClass(index + 1))}
            exit={onCategoryNav('vt-out')}
            default="none"
          >
            <Box data-reveal sx={{ height: '100%', ...scrollRevealSx }}>
              <PostCard post={post} />
            </Box>
          </ViewTransition>
        </Grid>
      ))}
    </Grid>
  );
}

// --- Page header + filters + grid --------------------------------------------

export default function MainContent({
  heading,
  description,
  categories,
  activeCategory,
  search,
  posts,
  emptyMessage,
}: {
  /** Page title under the site header; the home page has none. */
  heading?: string;
  description?: string | null;
  categories: Category[];
  activeCategory: string | null;
  search?: SearchProps;
  posts: PostSummary[];
  emptyMessage?: string;
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {heading && (
        <ViewTransition
          enter={onCategoryNav(enterClass(0))}
          exit={onCategoryNav('vt-out')}
          default="none"
        >
          <div>
            <Typography variant="h2" component="h1" gutterBottom>
              {heading}
            </Typography>
            {description && <Typography>{description}</Typography>}
          </div>
        </ViewTransition>
      )}
      <FilterBar categories={categories} active={activeCategory} search={search} />
      {posts.length > 0 ? (
        <FeaturedGrid posts={posts} />
      ) : (
        <Typography sx={{ color: 'text.secondary', py: 8, textAlign: 'center' }}>
          {emptyMessage ?? 'No posts here yet.'}
        </Typography>
      )}
    </Box>
  );
}
