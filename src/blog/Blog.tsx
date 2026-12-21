'use client';

import * as React from 'react';
import type { Category, PostSummary } from '@/lib/types';
import Latest from './components/Latest';
import MainContent from './components/MainContent';
import { useResetOnVisit } from './components/Search';
import { replayReveal, revealAddedAsArrivals, revealOnScreen, showOnScreenNow } from './Reveal';

// A mouse or trackpad (not a touch screen): searching there shows results as
// they are, without fading anything in.
const isDesktop = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Cards in the grid: two rows of 2, then a row of 3. The rest go in "Related work".
const FEATURED_COUNT = 7;

// On a category or tag page, or while searching, how many posts that aren't
// in the grid go under "Related work".
const OTHER_COUNT = 4;

// Splits text into lowercase words (letters and digits; "AI-built" is "ai" and "built").
const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/**
 * Whether a post matches the search: every word you type has to be the start
 * of a word in the post's title, summary, category, tags or authors. So "test"
 * finds "test" and "testing" but not "latest", and still filters as you type
 * ("Inte" finds "Intel").
 */
function matches(post: PostSummary, query: string) {
  const postWords = words(
    [
      post.title,
      post.excerpt,
      post.category?.title,
      ...post.tags.map((t) => t.title),
      ...post.authors.map((a) => a.name),
    ].join(' '),
  );
  return words(query).every((q) => postWords.some((w) => w.startsWith(q)));
}

/**
 * A blog listing: header, category filters, search, the featured card grid
 * and the "Related work" list. Used by the home, category, tag and search pages.
 *
 * Posts are in chronological order (oldest first). Posts marked "featured" in
 * Sanity go into the card grid first; the grid is then topped up in order.
 * Everything else is listed under "Related work".
 */
export default function Blog({
  posts,
  categories,
  heading,
  description,
  activeCategory,
  initialQuery = '',
  otherPosts = [],
  children,
}: {
  posts: PostSummary[];
  /**
   * Posts outside this listing (on a category or tag page, the rest of the
   * site). The first four are listed under "Related work", so it never repeats
   * what the category or tag already shows. While searching, posts that don't
   * match are listed there instead.
   */
  otherPosts?: PostSummary[];
  categories: Category[];
  heading?: string;
  description?: string | null;
  activeCategory: string | null;
  initialQuery?: string;
  /** Extra content under the list (the résumé on the home page). */
  children?: React.ReactNode;
}) {
  const [query, setQuery] = React.useState(initialQuery);
  // If the ?q= term in the URL changes, start from that new term.
  const [lastInitial, setLastInitial] = React.useState(initialQuery);
  if (initialQuery !== lastInitial) {
    setLastInitial(initialQuery);
    setQuery(initialQuery);
  }
  // Visiting the page again through a link starts the search over.
  useResetOnVisit(() => setQuery(initialQuery));

  // Search results change how long the page is, moving what's below them
  // (like the résumé) into view: fade in whatever arrived. On desktop, a search
  // shows it straight away instead (before the page is drawn).
  const typedOnDesktop = React.useRef(false);
  React.useLayoutEffect(() => {
    if (typedOnDesktop.current) showOnScreenNow();
  }, [query]);
  React.useEffect(() => {
    if (typedOnDesktop.current) typedOnDesktop.current = false;
    else revealOnScreen();
  }, [query]);

  const { featured, latest } = React.useMemo(() => {
    const searching = query.trim() !== '';
    const filtered = searching ? posts.filter((p) => matches(p, query)) : posts;
    const ordered = [...filtered.filter((p) => p.featured), ...filtered.filter((p) => !p.featured)];
    const grid = ordered.slice(0, FEATURED_COUNT);
    const inGrid = new Set(grid.map((p) => p.id));
    const inResults = new Set(filtered.map((p) => p.id));
    // Up to four more, none of them already shown: while searching, posts that
    // don't match (this page's own first); otherwise the rest of the site.
    const more = searching
      ? [...posts, ...otherPosts].filter((p) => !inResults.has(p.id))
      : otherPosts;
    return {
      featured: grid,
      latest: [
        // Only if there are more posts than the grid holds.
        ...filtered.filter((p) => !inGrid.has(p.id)),
        ...more.slice(0, OTHER_COUNT),
      ],
    };
  }, [posts, otherPosts, query]);

  // On a touch screen, clearing the search with the box's × fades the list in
  // afresh from the top, rather than new cards fading in among ones already showing. (Not
  // when typing or deleting letter by letter.) Before the page is drawn, so
  // nothing flashes.
  const list = React.useRef<HTMLDivElement>(null);
  const refade = React.useRef(false);
  React.useLayoutEffect(() => {
    if (!refade.current) return;
    refade.current = false;
    if (list.current) replayReveal(list.current);
  }, [featured, query]);

  return (
    <MainContent
      listRef={list}
      heading={heading}
      description={description}
      categories={categories}
      activeCategory={activeCategory}
      search={{
        value: query,
        onChange: (value, cleared) => {
          if (isDesktop()) {
            // New results on screen show at once (no fade), like the rest.
            typedOnDesktop.current = true;
          } else {
            revealAddedAsArrivals();
            refade.current = cleared && query !== '';
          }
          setQuery(value);
        },
      }}
      posts={featured}
      emptyMessage={query.trim() ? `No posts match “${query.trim()}”.` : undefined}
    >
      <Latest posts={latest} />
      {children}
    </MainContent>
  );
}
