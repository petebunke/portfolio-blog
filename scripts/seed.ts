// npm run db:seed -> reset SQLite to the demo posts from the MUI template.
import './load-env';

async function main() {
  const { replaceContent } = await import('../src/lib/db');
  const { getSeedSnapshot } = await import('../src/lib/seed-data');
  const snapshot = getSeedSnapshot();
  replaceContent(snapshot, 'demo');
  console.log(`✓ Seeded SQLite with ${snapshot.posts.length} demo posts.`);
}

main().catch((error) => {
  console.error('✗ Seed failed:', error.message ?? error);
  process.exit(1);
});
