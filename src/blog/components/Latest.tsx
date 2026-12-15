'use client';

import * as React from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Pagination from '@mui/material/Pagination';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import NavigateNextRoundedIcon from '@mui/icons-material/NavigateNextRounded';
import type { PostSummary } from '@/lib/types';
import { formatDate } from '@/lib/format';
import Author from './Author';

const PAGE_SIZE = 10;

const StyledTypography = styled(Typography)({
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

// The template's animated-underline title, as a link to the post.
const TitleLink = styled(NextLink)(({ theme }) => ({
  ...theme.typography.h6,
  display: 'block',
  marginBottom: '0.35em',
  paddingRight: '1.25rem',
  color: (theme.vars || theme).palette.text.primary,
  position: 'relative',
  textDecoration: 'none',
  '& .arrow': {
    visibility: 'hidden',
    position: 'absolute',
    right: 0,
    top: '50%',
    transform: 'translateY(-50%)',
  },
  '&:hover .arrow': {
    visibility: 'visible',
    opacity: 0.7,
  },
  '&:focus-visible': {
    outline: '3px solid',
    outlineColor: 'hsla(210, 98%, 48%, 0.5)',
    outlineOffset: '3px',
    borderRadius: '8px',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    width: 0,
    height: '1px',
    bottom: 0,
    left: 0,
    backgroundColor: (theme.vars || theme).palette.text.primary,
    opacity: 0.3,
    transition: 'width 0.3s ease, opacity 0.3s ease',
  },
  '&:hover::before': {
    width: '100%',
  },
}));

export default function Latest({
  posts,
  title = 'More posts',
  hideAuthors = false,
}: {
  posts: PostSummary[];
  title?: string;
  /** Show only the date under each post, without author names. */
  hideAuthors?: boolean;
}) {
  const [page, setPage] = React.useState(1);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const pageCount = Math.ceil(posts.length / PAGE_SIZE);

  // Go back to page 1 whenever the list changes (e.g. while searching).
  const [lastPosts, setLastPosts] = React.useState(posts);
  if (posts !== lastPosts) {
    setLastPosts(posts);
    setPage(1);
  }

  if (posts.length === 0) return null;

  const visible = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <Typography variant="h2" gutterBottom ref={headingRef}>
        {title}
      </Typography>
      <Grid container spacing={8} columns={12} sx={{ my: 4 }}>
        {visible.map((post) => (
          <Grid key={post.id} size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 1,
                height: '100%',
              }}
            >
              <Typography gutterBottom variant="caption" component="div">
                {post.category?.title}
              </Typography>
              <TitleLink href={`/blog/${post.slug}`}>
                {post.title}
                <NavigateNextRoundedIcon className="arrow" sx={{ fontSize: '1rem' }} />
              </TitleLink>
              <StyledTypography variant="body2" gutterBottom sx={{ color: 'text.secondary' }}>
                {post.excerpt}
              </StyledTypography>
              {hideAuthors ? (
                <Typography variant="caption">{formatDate(post.publishedAt)}</Typography>
              ) : (
                <Author authors={post.authors} date={post.publishedAt} />
              )}
            </Box>
          </Grid>
        ))}
      </Grid>
      {pageCount > 1 && (
        <Box sx={{ display: 'flex', flexDirection: 'row', pt: 4 }}>
          <Pagination
            hidePrevButton
            hideNextButton
            count={pageCount}
            boundaryCount={10}
            page={page}
            onChange={(_, value) => {
              setPage(value);
              headingRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </Box>
      )}
    </div>
  );
}
