'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import { useLayoutEffect, useRef, ViewTransition } from 'react';
import Chip from '@mui/material/Chip';
import useMediaQuery from '@mui/material/useMediaQuery';
import { gray } from '@/shared-theme/themePrimitives';
import { CATEGORY_NAV, onCategoryNav } from '../categoryTransition';
import type { Category } from '@/lib/types';
import { Search, type SearchProps } from './Search';
import Reveal, { markCategorySwitch } from '../Reveal';
import { takeRowScroll } from '../phoneStart';

/**
 * One category link. The highlighted pill behind the active one is its own
 * element, so when you switch category it can glide over to the new one.
 */
function CategoryChip({ href, label, active }: { href: string; label: string; active: boolean }) {
  // On phones the new page doesn't jump to the top first: it scrolls to the
  // category row from wherever you are (see phoneStart).
  const phone = useMediaQuery('(max-width: 599.95px)');
  return (
    <Box sx={{ position: 'relative', flexShrink: 0 }}>
      {active && (
        <ViewTransition name="category-pill" share={onCategoryNav('vt-pill')} default="none">
          <Box
            aria-hidden
            sx={(theme) => ({
              position: 'absolute',
              inset: 0,
              borderRadius: '999px',
              border: '1px solid',
              borderColor: gray[200],
              backgroundColor: gray[100],
              ...theme.applyStyles('dark', { borderColor: gray[700], backgroundColor: gray[800] }),
            })}
          />
        </ViewTransition>
      )}
      {/* Each label glides too (if the row moves), and stays on top of the
          pill as it passes underneath. */}
      <ViewTransition
        name={`chip-${href.replace(/[^a-zA-Z0-9_-]/g, '_')}`}
        share={onCategoryNav('vt-chip')}
        default="none"
      >
        <Chip
          component={NextLink}
          href={href}
          transitionTypes={[CATEGORY_NAV]}
          scroll={!phone}
          onClick={() => markCategorySwitch(href)}
          clickable
          size="medium"
          label={label}
          aria-current={active ? 'page' : undefined}
          sx={{
            position: 'relative',
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            '&:hover': { backgroundColor: active ? 'transparent' : undefined },
          }}
        />
      </ViewTransition>
    </Box>
  );
}

/**
 * The category chips + search box from the template, shared by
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
  // When the category row doesn't fit (phones), the new page's row starts
  // where the clicked row was, then lines the chosen category up with the
  // left edge of the page. That happens before the page is drawn, so the
  // switch animation glides the row there in one smooth motion.
  const row = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = row.current;
    if (!el || el.offsetParent === null || el.scrollWidth <= el.clientWidth) return;
    const from = takeRowScroll();
    if (from !== null) el.scrollLeft = from;
    const chip = el.querySelector('[aria-current="page"]');
    if (!chip) return;
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    el.scrollLeft += chip.getBoundingClientRect().left - el.getBoundingClientRect().left - pad;
  }, [active]);

  return (
    <>
      {/* Search on its own row on phones */}
      <Reveal
        data-category-bar
        sx={{
          display: { xs: 'flex', sm: 'none' },
          flexDirection: 'row',
          gap: 1,
          width: { xs: '100%', md: 'fit-content' },
        }}
      >
        <Search {...search} id="search-mobile" />
      </Reveal>
      <Reveal
        data-category-bar
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column-reverse', md: 'row' },
          width: '100%',
          justifyContent: 'space-between',
          alignItems: { xs: 'start', md: 'center' },
          gap: 4,
        }}
      >
        <Box
          ref={row}
          component="nav"
          aria-label="Blog categories"
          sx={{
            display: 'inline-flex',
            flexDirection: 'row',
            gap: 3,
            // The category row scrolls sideways on its own when it doesn't fit.
            // (The search boxes' wrappers don't clip, so the search field's
            // focus ring isn't cut off into square corners.)
            // On phones it runs to the screen edges (with the page's 16px
            // margin inside it), so a chip at either end is never cut off.
            maxWidth: { xs: 'calc(100% + 32px)', sm: '100%' },
            mx: { xs: -2, sm: 0 },
            px: { xs: 2, sm: 0 },
            overflow: 'auto',
          }}
        >
          <CategoryChip href="/" label="All categories" active={active === 'all'} />
          {categories.map((category) => (
            <CategoryChip
              key={category.id}
              href={`/category/${category.slug}`}
              label={category.title}
              active={active === category.slug}
            />
          ))}
        </Box>
        <Box
          sx={{
            display: { xs: 'none', sm: 'flex' },
            flexDirection: 'row',
            gap: 1,
            width: { xs: '100%', md: 'fit-content' },
          }}
        >
          <ViewTransition name="filter-search" share={onCategoryNav('vt-chip')} default="none">
            <Box sx={{ width: '100%' }}>
              <Search {...search} id="search" />
            </Box>
          </ViewTransition>
        </Box>
      </Reveal>
    </>
  );
}
