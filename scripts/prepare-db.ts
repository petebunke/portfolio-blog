// Runs automatically before `npm run dev` and `npm run build`.
//  - Sanity connected  -> sync from Sanity (falls back to existing data on error)
//  - Not connected yet -> make sure the demo posts are in SQLite
import './load-env';

async function main() {
  const { isSanityConfigured } = await import('../src/sanity/env');
  const { isEmpty, replaceContent } = await import('../src/lib/db');
  const { getSeedSnapshot } = await import('../src/lib/seed-data');

  if (isSanityConfigured) {
    const { syncFromSanity } = await import('../src/lib/sync');
    try {
      const result = await syncFromSanity();
      if (result.skipped) console.warn(`⚠ ${result.skipped}`);
      else console.log(`✓ Synced ${result.posts} posts from Sanity into SQLite.`);
      return;
    } catch (error) {
      console.warn(
        `⚠ Could not reach Sanity (${(error as Error).message}). Using the existing SQLite data.`,
      );
    }
  }

  if (isEmpty()) {
    replaceContent(getSeedSnapshot(), 'demo');
    console.log('✓ SQLite was empty, so it was filled with the demo posts.');
  }
}

main().catch((error) => {
  console.error('✗ Could not prepare the database:', error.message ?? error);
  process.exit(1);
});
