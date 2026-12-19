import type { Metadata } from 'next';
import Blog from '@/blog/Blog';
import Resume from '@/blog/Resume';
import { getAllPosts, getCategories, getProfile } from '@/lib/posts';
import { site, siteOpenGraph } from '@/lib/site';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { ...siteOpenGraph, url: '/' },
};

// Structured data: tells search engines who this site is about.
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${site.url}/#person`,
      name: site.name,
      alternateName: site.alternateNames,
      jobTitle: site.jobTitles,
      description: site.seoDescription,
      url: site.url,
      address: {
        '@type': 'PostalAddress',
        addressLocality: site.location.city,
        addressRegion: site.location.region,
        addressCountry: site.location.country,
      },
      knowsAbout: ['Web design', 'Front-end development', 'UX design', 'Digital product design'],
    },
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      name: site.title,
      url: site.url,
      author: { '@id': `${site.url}/#person` },
    },
  ],
};

export default async function HomePage() {
  const [posts, categories, profile] = await Promise.all([
    getAllPosts(),
    getCategories(),
    getProfile(),
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Blog posts={posts} categories={categories} activeCategory="all">
        <Resume profile={profile} />
      </Blog>
    </>
  );
}
