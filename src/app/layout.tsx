import type { Metadata } from 'next';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  alternates: { types: { 'application/rss+xml': '/rss.xml' } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: MUI sets the light/dark attribute on <html>
    // before React loads, to avoid a flash of the wrong color scheme.
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
