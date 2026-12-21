'use client';

import { useRef, ViewTransition } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import { imageUrl } from '@/lib/format';
import { youtubeId, youtubeThumbnail } from '@/lib/youtube';
import PlayBadge from '../media/PlayBadge';
import { cardName, onCategoryNav } from '../categoryTransition';
import type { Category, PostSummary } from '@/lib/types';
import FilterBar from './FilterBar';
import type { SearchProps } from './Search';
import Reveal, { useReplayRoot } from '../Reveal';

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
  // Every card rises slightly when hovered.
  transition: 'transform 250ms ease, box-shadow 250ms ease',
  '&:hover': {
    backgroundColor: 'transparent',
    cursor: 'pointer',
    transform: 'translateY(-4px)',
    boxShadow: '0 10px 24px -12px rgba(0, 0, 0, 0.25)',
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
          <Box sx={{ position: 'relative', '.MuiCard-root:hover & .play': { bgcolor: '#ff0033' } }}>
            <CardMedia
              component="img"
              alt={post.coverImageAlt ?? ''}
              image={image}
              sx={{
                aspectRatio: '16 / 9',
                objectFit: 'cover',
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            />
            {/* Videos get a play button, so you can tell at a glance. */}
            {videoId && <PlayBadge small />}
          </Box>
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
  return (
    <Grid container spacing={2} columns={12}>
      {posts.map((post, index) => (
        <Grid key={post.id} size={{ xs: 12, sm: 6, md: index < 4 ? 6 : 4 }}>
          {/* When switching category, a card on both pages glides to its new
              spot; the rest of the list fades over (see "listing" below). */}
          <ViewTransition
            name={cardName(post.id)}
            share={onCategoryNav('vt-card-move')}
            default="none"
          >
            <Reveal sx={{ height: '100%' }}>
              <PostCard post={post} />
            </Reveal>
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
  listRef,
  children,
}: {
  /** Page title under the site header; the home page has none. */
  heading?: string;
  description?: string | null;
  categories: Category[];
  activeCategory: string | null;
  search?: SearchProps;
  posts: PostSummary[];
  emptyMessage?: string;
  /** The list below the filters (cards and what's under them). */
  listRef?: React.Ref<HTMLDivElement>;
  /** Shown under the cards (e.g. "Related work"); fades along with them. */
  children?: React.ReactNode;
}) {
  // Clicking the logo makes the home page fade in afresh.
  const root = useRef<HTMLDivElement>(null);
  useReplayRoot(root);

  return (
    <Box ref={root} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <FilterBar categories={categories} active={activeCategory} search={search} />
      {/* The category title, under the categories. Every listing page has this
          slot (empty and taking no space on the home page), so switching
          category can always animate between the old and new one. */}
      <ViewTransition name="listing-heading" share={onCategoryNav('vt-heading')} default="none">
        {heading ? (
          <Reveal>
            <Typography variant="h2" component="h1" gutterBottom>
              {heading}
            </Typography>
            {description && <Typography>{description}</Typography>}
          </Reveal>
        ) : (
          <div style={{ height: 0, marginBottom: -32 }} />
        )}
      </ViewTransition>
      {/* Everything below the filters fades out and the new list rises in. */}
      <ViewTransition name="listing" share={onCategoryNav('vt-listing')} default="none">
        <Box ref={listRef} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {posts.length > 0 ? (
            <FeaturedGrid posts={posts} />
          ) : (
            <Typography sx={{ color: 'text.secondary', py: 8, textAlign: 'center' }}>
              {emptyMessage ?? 'No posts here yet.'}
            </Typography>
          )}
          {children}
        </Box>
      </ViewTransition>
    </Box>
  );
}
