'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { site } from '@/lib/site';
import ProfileDeck from './ProfileDeck';
import Reveal, { requestReplay } from '../Reveal';
// Notices category and tag picks on every page (see phoneStart).
import '../phoneStart';

/** Name, tagline and illustration at the top of every page. */
export default function SiteHeader() {
  // Your name is the page's main heading on the home page only; other pages
  // have their own (the category, tag or post title).
  const isHome = usePathname() === '/';

  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'flex-start', md: 'flex-end' },
        gap: 3,
      }}
    >
      <Reveal>
        <Typography
          variant="h1"
          component={isHome ? 'h1' : 'p'}
          gutterBottom
          sx={{ '& a': { color: 'inherit', textDecoration: 'none' } }}
        >
          <NextLink
            href="/"
            onClick={() => {
              // The home page fades in afresh (already there: back to the top first).
              if (isHome) window.scrollTo({ top: 0, behavior: 'instant' });
              requestReplay({ samePage: isHome });
            }}
          >
            {site.heading}
          </NextLink>
        </Typography>
        <Typography>{site.description}</Typography>
      </Reveal>
      {/* Illustration, right-aligned above the search box */}
      <Reveal sx={{ flexShrink: 0, width: { xs: '100%', md: 'auto' }, maxWidth: 366 }}>
        {/* Hover or tap: the six profiles stack into one. For the reverse
            (one splays out into six), use <ProfileDeck start="stacked" />. */}
        <ProfileDeck />
      </Reveal>
    </Box>
  );
}
