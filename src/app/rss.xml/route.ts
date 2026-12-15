// RSS feed at /rss.xml (the RSS button in the filter bar links here).
import { getAllPosts } from '@/lib/posts';
import { site } from '@/lib/site';

const escape = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export async function GET() {
  // Feeds list the newest post first.
  const posts = [...(await getAllPosts())].reverse();
  const items = posts
    .slice(0, 50)
    .map((post) => {
      const url = `${site.url}/blog/${post.slug}`;
      return `
    <item>
      <title>${escape(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
      <description>${escape(post.excerpt)}</description>${
        post.category ? `\n      <category>${escape(post.category.title)}</category>` : ''
      }
    </item>`;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(site.name)}</title>
    <link>${site.url}</link>
    <description>${escape(site.description)}</description>
    <atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
