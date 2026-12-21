import { Suspense } from 'react';
import type { Metadata } from 'next';
import Blog from '@/blog/Blog';
import SearchResults from '@/blog/SearchResults';
import { getAllPosts, getCategories } from '@/lib/posts';

export const metadata: Metadata = { title: 'Search', robots: { index: false } };

export default async function SearchPage() {
  const [posts, categories] = await Promise.all([getAllPosts(), getCategories()]);
  const props = {
    posts,
    categories,
    heading: 'Search',
    description: 'Search results on petebunke.com.',
    activeCategory: null,
    refadeWhenGrown: true,
  };
  return (
    // The search term comes from the URL (?q=...), which is only known in the
    // browser, so the full list shows until it's read.
    <Suspense fallback={<Blog {...props} />}>
      <SearchResults {...props} />
    </Suspense>
  );
}
