'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { site } from '@/lib/site';
import Reveal from '../Reveal';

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
          // The name is extra bold; other headings are bold.
          sx={{ fontWeight: 800, '& a': { color: 'inherit', textDecoration: 'none' } }}
        >
          <NextLink href="/">{site.heading}</NextLink>
        </Typography>
        <Typography>{site.description}</Typography>
      </Reveal>
      {/* Illustration, right-aligned above the search box */}
      <Reveal sx={{ flexShrink: 0, width: { xs: '100%', md: 'auto' }, maxWidth: 366 }}>
        <Box
          component="img"
          src="/header-illustration.webp"
          alt=""
          width={900}
          height={386}
          sx={{
            display: 'block',
            width: { xs: '100%', md: 'auto' },
            maxWidth: 366,
            height: 'auto',
            maxHeight: { md: 150 },
            flexShrink: 0,
          }}
        />
      </Reveal>
    </Box>
  );
}
