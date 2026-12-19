import type { Metadata } from 'next';
import { site, siteOpenGraph } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.seoDescription,
  keywords: site.keywords,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { types: { 'application/rss+xml': '/rss.xml' } },
  openGraph: siteOpenGraph,
  twitter: { card: 'summary_large_image', title: site.title, description: site.seoDescription },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: MUI sets the light/dark attribute on <html>
    // before React loads, to avoid a flash of the wrong color scheme.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Greycliff CF, the heading font, from Adobe Fonts. */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="stylesheet" href="https://use.typekit.net/tbz5upk.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
