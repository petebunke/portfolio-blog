import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Blog from '@/blog/Blog';
import { getAllPosts, getCategories, getTags } from '@/lib/posts';

// This page is built from the URL (the slug), so a click waits for it instead
// of showing a loading placeholder. Pages are prebuilt, so the wait is tiny.
export const instant = false;

export async function generateStaticParams() {
  const tags = await getTags();
  // Next.js needs at least one entry here; unknown slugs show the 404 page.
  return tags.length > 0 ? tags.map((t) => ({ slug: t.slug })) : [{ slug: '__none__' }];
}

export async function generateMetadata({ params }: PageProps<'/tag/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const tag = (await getTags()).find((t) => t.slug === slug);
  return tag ? { title: `#${tag.title}`, alternates: { canonical: `/tag/${slug}` } } : {};
}

export default async function TagPage({ params }: PageProps<'/tag/[slug]'>) {
  const { slug } = await params;
  const [posts, categories, tags] = await Promise.all([getAllPosts(), getCategories(), getTags()]);
  const tag = tags.find((t) => t.slug === slug);
  if (!tag) notFound();

  // This tag's posts go in the grid; up to four posts from elsewhere go under "Related work".
  const inListing = (p: (typeof posts)[number]) => p.tags.some((t) => t.slug === slug);

  return (
    <Blog
      posts={posts.filter(inListing)}
      otherPosts={posts.filter((p) => !inListing(p))}
      refadeWhenGrown
      categories={categories}
      heading={`#${tag.title}`}
      description={`Posts tagged “${tag.title}”`}
      activeCategory={null}
    />
  );
}
