// Runs automatically before `npm run dev` and `npm run build`.
//  - Sanity connected  -> sync from Sanity (falls back to existing data on error)
//  - Not connected yet -> make sure the demo posts are in SQLite
//
// On Vercel the database becomes part of the deploy, so the build stops with
// an error rather than putting the demo posts (or nothing) on your live site.
import './load-env';

const onVercel = process.env.VERCEL === '1';
// This script fills the database, so it may write even on Vercel.
process.env.SQLITE_WRITE = '1';

async function main() {
  const { isSanityConfigured } = await import('../src/sanity/env');
  const { isEmpty, replaceContent, getDb } = await import('../src/lib/db');

  if (onVercel && !isSanityConfigured) {
    throw new Error(
      'NEXT_PUBLIC_SANITY_PROJECT_ID is not set in Vercel (Settings → Environment Variables).',
    );
  }
  const { getSeedSnapshot } = await import('../src/lib/seed-data');

  if (isSanityConfigured) {
    const { syncFromSanity } = await import('../src/lib/sync');
    try {
      const result = await syncFromSanity();
      if (result.skipped) console.warn(`⚠ ${result.skipped}`);
      else console.log(`✓ Synced ${result.posts} posts from Sanity into SQLite.`);
      if (onVercel) {
        // Fold everything into the one file, so the deploy can read it as-is.
        getDb().pragma('wal_checkpoint(TRUNCATE)');
        getDb().pragma('journal_mode = DELETE');
      }
      return;
    } catch (error) {
      if (onVercel) throw new Error(`Could not reach Sanity: ${(error as Error).message}`);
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
