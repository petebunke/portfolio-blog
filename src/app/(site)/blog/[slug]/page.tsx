import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Divider from '@mui/material/Divider';
import FilterBar from '@/blog/components/FilterBar';
import Latest from '@/blog/components/Latest';
import PostBody from '@/blog/post/PostBody';
import PostMasthead from '@/blog/post/PostMasthead';
import { youtubeId, youtubeThumbnail } from '@/lib/youtube';
import { imageUrl } from '@/lib/format';
import { getAllPosts, getCategories, getPost } from '@/lib/posts';
import { site } from '@/lib/site';

const RELATED_COUNT = 4;

// This page is built from the URL (the slug), so a click waits for it instead
// of showing a loading placeholder. Pages are prebuilt, so the wait is tiny.
export const instant = false;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  // Next.js needs at least one entry here; unknown slugs show the 404 page.
  return posts.length > 0 ? posts.map((p) => ({ slug: p.slug })) : [{ slug: '__none__' }];
}

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const videoId = youtubeId(post.videoUrl);
  const image = imageUrl(post.coverImageUrl, 1200) ?? (videoId ? youtubeThumbnail(videoId) : null);
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      siteName: site.name,
      locale: 'en_US',
      url: `/blog/${post.slug}`,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      authors: post.authors.map((a) => a.name),
      tags: post.tags.map((t) => t.title),
      images: image ? [image] : undefined,
    },
  };
}

export default async function PostPage({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params;
  const [post, allPosts, categories] = await Promise.all([
    getPost(slug),
    getAllPosts(),
    getCategories(),
  ]);
  if (!post) notFound();

  // Related: same category first, then posts sharing a tag, then the newest.
  const tagSlugs = new Set(post.tags.map((t) => t.slug));
  const score = (p: (typeof allPosts)[number]) =>
    (p.category?.id === post.category?.id ? 2 : 0) +
    (p.tags.some((t) => tagSlugs.has(t.slug)) ? 1 : 0);
  const related = allPosts
    .filter((p) => p.id !== post.id)
    .map((p, index) => ({ p, index, s: score(p) }))
    .sort((a, b) => b.s - a.s || a.index - b.index)
    .slice(0, RELATED_COUNT)
    .map(({ p }) => p);

  return (
    <>
      {/* Same categories / search / RSS bar as the home page */}
      <FilterBar categories={categories} active={post.category?.slug ?? null} />
      <PostMasthead post={post} />
      <PostBody body={post.body} tags={post.tags} />
      {related.length > 0 && (
        <>
          <Divider sx={{ my: 4 }} />
          <Latest posts={related} title="Related work" />
        </>
      )}
    </>
  );
}
