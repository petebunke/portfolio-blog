import type { NextConfig } from "next";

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
};

export default nextConfig;
