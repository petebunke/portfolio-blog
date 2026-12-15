'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

export type SearchProps = {
  /** When given, the search filters the current page as you type. */
  value?: string;
  onChange?: (value: string) => void;
  id?: string;
};

/**
 * The search box from the template. On pages that list posts it filters them
 * live; elsewhere (e.g. on a post page) pressing Enter opens /search.
 */
export function Search({ value, onChange, id = 'search' }: SearchProps) {
  const router = useRouter();
  const [draft, setDraft] = React.useState('');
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
        onChange={(event) =>
          live ? onChange(event.target.value) : setDraft(event.target.value)
        }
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
