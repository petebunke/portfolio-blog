// Development only: while `npm run dev` is running, listen to Sanity and copy
// changes into SQLite as soon as you publish, so you just reload the page.
// (Online, the /api/sync webhook does this job instead.)

import { syncFromSanity, getSanityClient } from './sync';

const WATCHED_TYPES = ['post', 'category', 'tag', 'author', 'profile'];

declare global {
  var __devSyncStarted: boolean | undefined;
}

export function startDevSync() {
  if (globalThis.__devSyncStarted) return;
  globalThis.__devSyncStarted = true;

  let timer: ReturnType<typeof setTimeout> | undefined;
  const sync = () => {
    clearTimeout(timer);
    // Wait a moment so several quick changes become one sync.
    timer = setTimeout(async () => {
      try {
        const result = await syncFromSanity();
        if (result.skipped) console.warn(`⚠ [sanity] ${result.skipped}`);
        else
          console.log(
            `✓ [sanity] Synced ${result.posts} posts, ${result.categories} categories, ` +
              `${result.tags} tags. Reload the page to see changes.`,
          );
      } catch (error) {
        console.warn(`⚠ [sanity] Sync failed: ${(error as Error).message}`);
      }
    }, 1000);
  };

  getSanityClient()
    .listen(
      `*[_type in $types]`,
      { types: WATCHED_TYPES },
      // Only fire once the change can be queried; drafts are ignored.
      { visibility: 'query', includeResult: false, events: ['mutation'] },
    )
    .subscribe({
      next: sync,
      error: (error) =>
        console.warn(`⚠ [sanity] Stopped listening for changes: ${error.message}`),
    });

  console.log('✓ [sanity] Watching for published changes.');
}
