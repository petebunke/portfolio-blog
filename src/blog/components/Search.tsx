'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { flushSync } from 'react-dom';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

// Whether the page about to be shown was reached by clicking a link (rather
// than the browser's Back or Forward button). Pages visited earlier stay
// loaded in the background, search text included.
let linkNav = false;
if (typeof window !== 'undefined') {
  window.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      // Only a link that opens a page of this site in this tab.
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) {
        // A link to the page you're already on (like the logo on the home
        // page): nothing new opens, so clear the search right here.
        window.dispatchEvent(new Event('search-reset'));
      } else {
        linkNav = true;
      }
    },
    true,
  );
}

/**
 * Calls `reset` whenever the page is shown after clicking a link to it, so its
 * search starts empty. Back and Forward keep what you'd typed.
 */
export function useResetOnVisit(reset: () => void) {
  const latest = React.useRef(reset);
  React.useEffect(() => {
    latest.current = reset;
  });
  React.useEffect(() => {
    // Applied right away, so the page's fresh fade-in (the logo) sees the
    // full list.
    const onReset = () => flushSync(() => latest.current());
    window.addEventListener('search-reset', onReset);
    if (linkNav) {
      latest.current();
      // Every search box on the new page gets to see it, then it's used up.
      setTimeout(() => (linkNav = false));
    }
    return () => window.removeEventListener('search-reset', onReset);
  }, []);
}

export type SearchProps = {
  /** When given, the search filters the current page as you type. */
  value?: string;
  /** `cleared`: emptied with the box's × button (not by deleting letters). */
  onChange?: (value: string, cleared: boolean) => void;
  id?: string;
};

/**
 * The search box from the template. On pages that list posts it filters them
 * live; elsewhere (e.g. on a post page) pressing Enter opens /search.
 */
export function Search({ value, onChange, id = 'search' }: SearchProps) {
  const router = useRouter();
  const [draft, setDraft] = React.useState('');
  useResetOnVisit(() => setDraft(''));
  const live = onChange !== undefined;

  return (
    <FormControl
      component="form"
      role="search"
      sx={{ width: { xs: '100%', md: '25ch' } }}
      variant="outlined"
      onSubmit={(event: React.FormEvent) => {
        event.preventDefault();
        const query = (live ? value : draft)?.trim();
        if (!live && query) router.push(`/search?q=${encodeURIComponent(query)}`);
      }}
    >
      <OutlinedInput
        size="small"
        id={id}
        placeholder="Search…"
        sx={{ flexGrow: 1 }}
        value={live ? value : draft}
        onChange={(event) => {
          const text = event.target.value;
          if (!live) return setDraft(text);
          // Typing and deleting say what they did (inputType); the browser's
          // × button that empties a search box doesn't.
          onChange(text, text === '' && !(event.nativeEvent as InputEvent).inputType);
        }}
        startAdornment={
          <InputAdornment position="start" sx={{ color: 'text.primary' }}>
            <SearchRoundedIcon fontSize="small" />
          </InputAdornment>
        }
        inputProps={{
          'aria-label': 'search',
          type: 'search',
        }}
      />
    </FormControl>
  );
}
