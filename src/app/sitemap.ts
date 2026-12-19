// The sitemap at /sitemap.xml: every public page, so search engines can find them all.
import type { MetadataRoute } from 'next';
import { getAllPosts, getCategories, getTags } from '@/lib/posts';
import { site } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories, tags] = await Promise.all([getAllPosts(), getCategories(), getTags()]);
  const newest = posts.reduce((d, p) => (p.publishedAt > d ? p.publishedAt : d), '');
  return [
    { url: site.url, lastModified: newest || undefined, priority: 1 },
    ...posts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: p.publishedAt,
      priority: 0.8,
    })),
    ...categories.map((c) => ({ url: `${site.url}/category/${c.slug}`, priority: 0.5 })),
    ...tags.map((t) => ({ url: `${site.url}/tag/${t.slug}`, priority: 0.3 })),
  ];
}
