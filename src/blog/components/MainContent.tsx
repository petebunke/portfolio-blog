'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import { imageUrl } from '@/lib/format';
import type { Category, PostSummary } from '@/lib/types';
import Author from './Author';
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

type CardVariant = 'wide' | 'tall' | 'text';

function PostCard({ post, variant }: { post: PostSummary; variant: CardVariant }) {
  const image = imageUrl(post.coverImageUrl, 1200);
  const showImage = variant !== 'text' && image;

  return (
    <CardLink href={`/blog/${post.slug}`}>
      <StyledCard variant="outlined">
        {showImage && (
          <CardMedia
            component="img"
            alt={post.coverImageAlt ?? ''}
            image={image}
            sx={
              variant === 'wide'
                ? { aspectRatio: '16 / 9', borderBottom: '1px solid', borderColor: 'divider' }
                : {
                    height: { sm: 'auto', md: '50%' },
                    aspectRatio: { sm: '16 / 9', md: '' },
                    objectFit: 'cover',
                  }
            }
          />
        )}
        <StyledCardContent
          sx={
            variant === 'text'
              ? { justifyContent: 'space-between', height: '100%' }
              : undefined
          }
        >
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
        <Author authors={post.authors} date={post.publishedAt} sx={{ padding: '16px' }} />
      </StyledCard>
    </CardLink>
  );
}

// --- The grid ----------------------------------------------------------------

/**
 * With 6+ posts this is the template's layout (2 wide cards, then 3 columns
 * where the middle column stacks two text-only cards). With fewer posts it
 * falls back to a simple grid.
 */
function FeaturedGrid({ posts }: { posts: PostSummary[] }) {
  if (posts.length >= 6) {
    return (
      <Grid container spacing={2} columns={12}>
        <Grid size={{ xs: 12, md: 6 }}>
          <PostCard post={posts[0]} variant="wide" />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <PostCard post={posts[1]} variant="wide" />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <PostCard post={posts[2]} variant="tall" />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
            <PostCard post={posts[3]} variant="text" />
            <PostCard post={posts[4]} variant="text" />
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <PostCard post={posts[5]} variant="tall" />
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={2} columns={12}>
      {posts.map((post, index) => (
        <Grid key={post.id} size={{ xs: 12, md: index < 2 ? 6 : 4 }}>
          <PostCard post={post} variant="wide" />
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
  heading: string;
  description?: string | null;
  categories: Category[];
  activeCategory: string | null;
  search?: SearchProps;
  posts: PostSummary[];
  emptyMessage?: string;
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div>
        <Typography variant="h1" gutterBottom>
          {heading}
        </Typography>
        {description && <Typography>{description}</Typography>}
      </div>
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
