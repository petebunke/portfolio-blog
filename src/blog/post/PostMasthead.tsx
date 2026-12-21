'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { bodyFont } from '@/shared-theme/themePrimitives';
import { imageUrl } from '@/lib/format';
import { youtubeId } from '@/lib/youtube';
import YouTubePlayer from '../media/YouTubePlayer';
import ImageLink from '../media/ImageLink';
import Reveal, { isFirstLoad, markCategorySwitch, replayReveal } from '../Reveal';
import type { Post } from '@/lib/types';

// Pixels trimmed off each edge of the cover image.
const CROP = 8;

// On phones, a post page opens scrolled down to its masthead (category, title,
// summary), skipping the site header, which is the same on every page. Leaves
// the page alone if it's already further down (going back to a post you'd
// scrolled through), or if the address has a #section link.
function startAtArticle(el: HTMLElement | null) {
  if (!el || location.hash || !matchMedia('(max-width: 599.95px)').matches) return false;
  const top = el.getBoundingClientRect().top + scrollY - 20;
  if (scrollY >= top) return false;
  scrollTo({ top, behavior: 'instant' });
  return true;
}
// The same, as a script tag for when the post's address is opened directly.
const START_AT_ARTICLE_SCRIPT = `(function () {
  if (location.hash || !matchMedia('(max-width: 599.95px)').matches) return;
  var el = document.currentScript && document.currentScript.parentElement;
  if (!el) return;
  var top = el.getBoundingClientRect().top + scrollY - 20;
  if (scrollY < top) scrollTo({ top: top, behavior: 'instant' });
})();`;

// True only while the page is built on the server and while the browser takes
// it over (hydration); false when React draws the page itself (a link within
// the site), where a script tag wouldn't run and React warns about it.
const noSubscription = () => () => {};
const useFromServer = () =>
  useSyncExternalStore(
    noSubscription,
    () => false,
    () => true,
  );

/** The top of a post page: category, title, summary and cover image. */
export default function PostMasthead({ post }: { post: Post }) {
  const cover = imageUrl(post.coverImageUrl, 2000);
  const videoId = youtubeId(post.videoUrl);

  // Opening the post from another page of the site.
  // (A ref, not an id: pages visited earlier stay in the document, hidden.)
  const header = useRef<HTMLElement>(null);
  const fromServer = useFromServer();
  useEffect(() => {
    const jumped = startAtArticle(header.current);
    // Then fade the post in, as if the page had just loaded. (On a first load
    // it already does.)
    if (header.current && (jumped || !isFirstLoad())) replayReveal(header.current);
  }, [post.slug]);

  return (
    <Box component="header" ref={header} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Opening the post's address directly: runs as soon as the browser
          reaches it, before the page is shown, so it doesn't jump. */}
      {fromServer && <script dangerouslySetInnerHTML={{ __html: START_AT_ARTICLE_SCRIPT }} />}
      <Box sx={{ maxWidth: 800, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {post.category && (
          <Reveal>
            <Chip
              component={NextLink}
              href={`/category/${post.category.slug}`}
              onClick={() => markCategorySwitch(`/category/${post.category!.slug}`)}
              clickable
              size="small"
              label={post.category.title}
            />
          </Reveal>
        )}
        <Reveal>
          <Typography variant="h1" sx={{ fontSize: { xs: '2.25rem', md: '3rem' } }}>
            {post.title}
          </Typography>
        </Reveal>
        {post.excerpt && (
          <Reveal>
            <Typography
              variant="h6"
              component="p"
              sx={{ color: 'text.secondary', fontFamily: bodyFont, fontWeight: 400 }}
            >
              {post.excerpt}
            </Typography>
          </Reveal>
        )}
      </Box>
      <Reveal>
        {videoId ? (
          <YouTubePlayer id={videoId} title={post.title} />
        ) : (
          cover && (
            <ImageLink href={post.coverImageLink} label={post.coverImageAlt ?? undefined}>
              {/* The frame trims a few pixels off every edge of the image, so
             screenshots don't show their own border or browser edge. */}
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: { xs: '16 / 9', md: '21 / 9' },
                  overflow: 'hidden',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Box
                  component="img"
                  src={cover}
                  alt={post.coverImageAlt ?? ''}
                  // Also shown as a tooltip when you hover over the image.
                  title={post.coverImageAlt || undefined}
                  sx={{
                    position: 'absolute',
                    top: `-${CROP}px`,
                    left: `-${CROP}px`,
                    width: `calc(100% + ${CROP * 2}px)`,
                    height: `calc(100% + ${CROP * 2}px)`,
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </Box>
            </ImageLink>
          )
        )}
      </Reveal>
    </Box>
  );
}
