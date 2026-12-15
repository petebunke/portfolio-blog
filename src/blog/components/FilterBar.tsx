'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import RssFeedRoundedIcon from '@mui/icons-material/RssFeedRounded';
import ColorModeIconDropdown from '@/shared-theme/ColorModeIconDropdown';
import type { Category } from '@/lib/types';
import { Search, type SearchProps } from './Search';

const inactiveChipSx = { backgroundColor: 'transparent', border: 'none' };

function SearchAndRss({ search, id }: { search?: SearchProps; id: string }) {
  return (
    <>
      <Search {...search} id={id} />
      <IconButton
        size="small"
        aria-label="RSS feed"
        component="a"
        href="/rss.xml"
      >
        <RssFeedRoundedIcon />
      </IconButton>
      <ColorModeIconDropdown />
    </>
  );
}

/**
 * The category chips + search box + RSS button from the template (plus the
 * light/dark toggle, which used to live in the top bar), shared by
 * the home page, category/tag pages, search page and post pages.
 *
 * `active` is the slug of the highlighted category, 'all' for the
 * "All categories" chip, or null for none.
 */
export default function FilterBar({
  categories,
  active,
  search,
}: {
  categories: Category[];
  active: string | null;
  search?: SearchProps;
}) {
  return (
    <>
      {/* Search on its own row on phones */}
      <Box
        sx={{
          display: { xs: 'flex', sm: 'none' },
          flexDirection: 'row',
          gap: 1,
          width: { xs: '100%', md: 'fit-content' },
          overflow: 'auto',
        }}
      >
        <SearchAndRss search={search} id="search-mobile" />
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column-reverse', md: 'row' },
          width: '100%',
          justifyContent: 'space-between',
          alignItems: { xs: 'start', md: 'center' },
          gap: 4,
          overflow: 'auto',
        }}
      >
        <Box
          component="nav"
          aria-label="Blog categories"
          sx={{
            display: 'inline-flex',
            flexDirection: 'row',
            gap: 3,
            overflow: 'auto',
          }}
        >
          <Chip
            component={NextLink}
            href="/"
            clickable
            size="medium"
            label="All categories"
            aria-current={active === 'all' ? 'page' : undefined}
            sx={active === 'all' ? undefined : inactiveChipSx}
          />
          {categories.map((category) => (
            <Chip
              key={category.id}
              component={NextLink}
              href={`/category/${category.slug}`}
              clickable
              size="medium"
              label={category.title}
              aria-current={active === category.slug ? 'page' : undefined}
              sx={active === category.slug ? undefined : inactiveChipSx}
            />
          ))}
        </Box>
        <Box
          sx={{
            display: { xs: 'none', sm: 'flex' },
            flexDirection: 'row',
            gap: 1,
            width: { xs: '100%', md: 'fit-content' },
            overflow: 'auto',
          }}
        >
          <SearchAndRss search={search} id="search" />
        </Box>
      </Box>
    </>
  );
}
