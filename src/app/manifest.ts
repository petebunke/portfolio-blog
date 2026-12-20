import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

// For "Add to Home Screen" on Android and installing the site as an app. The
// tab icons themselves are src/app/favicon.ico, icon.svg and apple-icon.png.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: site.seoDescription,
    start_url: '/',
    display: 'browser',
    background_color: '#0e1114',
    theme_color: '#0e1114',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      // Full-bleed, with the letters inside the safe zone, for Android to
      // crop into a circle or other shape.
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
