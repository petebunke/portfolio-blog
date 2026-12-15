// Runs once when the Next.js server starts.

export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  if (process.env.NODE_ENV !== 'development') return;

  const { isSanityConfigured } = await import('./sanity/env');
  if (!isSanityConfigured) return;

  const { startDevSync } = await import('./lib/dev-sync');
  startDevSync();
}
