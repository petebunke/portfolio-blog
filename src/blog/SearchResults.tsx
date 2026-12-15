'use client';

import { useSearchParams } from 'next/navigation';
import type { ComponentProps } from 'react';
import Blog from './Blog';

/** Blog listing pre-filled with the ?q= search term from the URL. */
export default function SearchResults(props: ComponentProps<typeof Blog>) {
  const query = useSearchParams().get('q') ?? '';
  return <Blog {...props} initialQuery={query} />;
}
