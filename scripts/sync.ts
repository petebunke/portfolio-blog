// npm run sync            -> copy published posts from Sanity into SQLite
// npm run sync -- --force -> same, even if Sanity has no posts yet
import './load-env';

async function main() {
  const { syncFromSanity } = await import('../src/lib/sync');
  const force = process.argv.includes('--force');
  const result = await syncFromSanity({ force });
  if (result.skipped) {
    console.warn(`⚠ ${result.skipped}`);
    return;
  }
  console.log(
    `✓ Synced from Sanity: ${result.posts} posts, ${result.categories} categories, ` +
      `${result.tags} tags, ${result.authors} authors.`,
  );
}

main().catch((error) => {
  console.error('✗ Sync failed:', error.message ?? error);
  process.exit(1);
});
