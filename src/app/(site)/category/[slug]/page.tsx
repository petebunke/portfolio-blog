import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Blog from '@/blog/Blog';
import Resume from '@/blog/Resume';
import { getAllPosts, getCategories, getProfile } from '@/lib/posts';

// This page is built from the URL (the slug), so a click waits for it instead
// of showing a loading placeholder. Pages are prebuilt, so the wait is tiny.
export const instant = false;

export async function generateStaticParams() {
  const categories = await getCategories();
  // Next.js needs at least one entry here; unknown slugs show the 404 page.
  return categories.length > 0 ? categories.map((c) => ({ slug: c.slug })) : [{ slug: '__none__' }];
}

export async function generateMetadata({
  params,
}: PageProps<'/category/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  return category
    ? {
        title: category.title,
        description: category.description ?? undefined,
        alternates: { canonical: `/category/${slug}` },
      }
    : {};
}

export default async function CategoryPage({ params }: PageProps<'/category/[slug]'>) {
  const { slug } = await params;
  const [posts, categories, profile] = await Promise.all([
    getAllPosts(),
    getCategories(),
    getProfile(),
  ]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  // This category's posts go in the grid; two posts from elsewhere go under "Related work".
  const inListing = (p: (typeof posts)[number]) => p.category?.slug === slug;

  return (
    <Blog
      posts={posts.filter(inListing)}
      otherPosts={posts.filter((p) => !inListing(p))}
      categories={categories}
      heading={category.title}
      description={category.description}
      activeCategory={slug}
    >
      <Resume profile={profile} />
    </Blog>
  );
}
