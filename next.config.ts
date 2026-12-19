import type { NextConfig } from 'next';

// Where your files live (your cPanel hosting). src/proxy.ts uses the same address.
const ASSETS_ORIGIN = 'https://assets.petebunke.com';

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Ship the SQLite file with the deploy, so pages rendered on demand (search,
  // hourly refreshes) can read it.
  outputFileTracingIncludes: {
    '/*': ['./data/blog.db'],
    '/**': ['./data/blog.db'],
  },
  // `npm run dev:poll`: check files for real changes once a second instead of
  // reacting to every file-system event. For folders synced by iCloud, which
  // touches files constantly and can make the dev server reload in a loop.
  ...(process.env.DEV_POLL ? { watchOptions: { pollIntervalMs: 1000 } } : {}),
  // Anything this site doesn't have itself (old pages, images, PDFs, HTML
  // emails...) is fetched from assets.petebunke.com, while the address bar keeps
  // showing petebunke.com. "fallback" means the site's own pages and files
  // always win; only addresses that would otherwise be a 404 go to the
  // assets server.
  // Next.js normally strips a trailing slash from every address. Old folders on
  // the assets server need theirs (their pages link to files relative to the
  // folder), so src/proxy.ts handles trailing slashes instead.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [{ source: '/:path*', destination: `${ASSETS_ORIGIN}/:path*` }],
    };
  },
};

export default nextConfig;
