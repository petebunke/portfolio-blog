import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // The build cache, which Next.js rewrites constantly while `npm run dev`
  // runs. iCloud skips folders ending in ".nosync", so it doesn't sync (and
  // trip over) this throwaway folder. Your actual project is still backed up.
  distDir: '.next.nosync',
  cacheComponents: true,
  partialPrefetching: true,
  // `npm run dev:poll`: check files for real changes once a second instead of
  // reacting to every file-system event. For folders synced by iCloud, which
  // touches files constantly and can make the dev server reload in a loop.
  ...(process.env.DEV_POLL ? { watchOptions: { pollIntervalMs: 1000 } } : {}),
};

export default nextConfig;
