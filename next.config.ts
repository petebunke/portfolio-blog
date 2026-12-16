import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // `npm run dev:poll`: check files for real changes once a second instead of
  // reacting to every file-system event. For folders synced by iCloud, which
  // touches files constantly and can make the dev server reload in a loop.
  ...(process.env.DEV_POLL ? { watchOptions: { pollIntervalMs: 1000 } } : {}),
};

export default nextConfig;
