import type { Metadata } from 'next';

// Site-wide settings. Edit these to make the blog yours.

export const site = {
  name: 'Pete Bunke',
  /** The browser tab title on the home page. Other pages show "Page title · Pete Bunke". */
  title: 'Pete Bunke - Designer, Developer, Director',
  heading: 'Pete Bunke',
  /** The tagline under your name in the header. */
  description: 'Designer. Developer. Director.',
  /** What search engines and link previews show under the title (aim for under ~160 characters). */
  seoDescription:
    'Pete Bunke is a Portland, Oregon senior web designer, digital product designer and creative technologist: designer, developer and director of web experiences.',
  /** Search terms. Google mostly ignores these, but other search engines and tools still read them. */
  keywords: [
    'Pete Bunke',
    'Peter Bunke',
    'Peter Alexander Bunke',
    'Pete Alexander Bunke',
    'Senior Web Designer',
    'Web Experience Designer',
    'Web Producer',
    'Digital Product Designer',
    'Design Technologist',
    'Front-End Designer',
    'Front End Designer',
    'Creative Technologist',
    'UX Developer',
    'UX Designer',
    'Web Designer',
    'Web Developer',
    'Front-End Developer',
    'Creative Director',
    'Portland web designer',
    'Portland Oregon web designer',
    'Portland OR web designer',
    'Portland front-end designer',
    'Portland creative technologist',
    'Portland UX developer',
    'Portland digital product designer',
  ],
  /** Job titles, for search engines' understanding of who you are (structured data). */
  jobTitles: [
    'Senior Web Designer',
    'Web Experience Designer',
    'Web Producer',
    'Digital Product Designer',
    'Design Technologist',
    'Front-End Designer',
    'Creative Technologist',
    'UX Developer',
  ],
  alternateNames: ['Peter Bunke', 'Peter Alexander Bunke', 'Pete Alexander Bunke'],
  location: { city: 'Portland', region: 'OR', country: 'US' },
  /** Google Analytics 4 measurement ID. Leave empty to turn analytics off. */
  gaId: 'G-K43HFBSPHM',
  /**
   * Your public URL, used for absolute links (RSS feed, link previews, search
   * engines). On Vercel it's picked up automatically from your production
   * domain; set NEXT_PUBLIC_SITE_URL to override it.
   */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'http://localhost:3000')
  ).replace(/\/$/, ''),
};

// Link-preview defaults. A page that sets its own openGraph replaces these
// entirely, so pages spread this in rather than starting from scratch.
export const siteOpenGraph = {
  type: 'website',
  siteName: site.name,
  title: site.title,
  description: site.seoDescription,
  locale: 'en_US',
} satisfies Metadata['openGraph'];
