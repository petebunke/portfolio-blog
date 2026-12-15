// npm run sanity:import-demo
//
// Copies the demo posts, categories, tags and authors into your Sanity
// project (including cover images) so you start with real content to edit.
// Needs SANITY_API_WRITE_TOKEN in .env.local. Safe to run more than once:
// documents are created or replaced by ID.
import './load-env';

async function main() {
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!token) {
    throw new Error(
      'Add SANITY_API_WRITE_TOKEN to .env.local first (sanity.io/manage → API → Tokens → Editor).',
    );
  }
  const { getSanityClient } = await import('../src/lib/sync');
  const { getSeedSnapshot } = await import('../src/lib/seed-data');
  const client = getSanityClient(token);
  const snapshot = getSeedSnapshot();
  const ref = (id: string) => ({ _type: 'reference', _ref: id, _key: id });

  let tx = client.transaction();
  snapshot.categories.forEach((c, i) =>
    (tx = tx.createOrReplace({
      _id: c.id,
      _type: 'category',
      title: c.title,
      slug: { _type: 'slug', current: c.slug },
      description: c.description ?? undefined,
      order: c.sortOrder ?? i,
    })),
  );
  snapshot.tags.forEach((t) =>
    (tx = tx.createOrReplace({
      _id: t.id,
      _type: 'tag',
      title: t.title,
      slug: { _type: 'slug', current: t.slug },
    })),
  );
  snapshot.authors.forEach((a) =>
    (tx = tx.createOrReplace({
      _id: a.id,
      _type: 'author',
      name: a.name,
      slug: { _type: 'slug', current: a.slug ?? a.id },
    })),
  );
  await tx.commit();
  console.log('✓ Imported categories, tags and authors.');

  for (const p of snapshot.posts) {
    let mainImage: Record<string, unknown> | undefined;
    if (p.coverImageUrl) {
      try {
        const res = await fetch(p.coverImageUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const asset = await client.assets.upload(
          'image',
          Buffer.from(await res.arrayBuffer()),
          { filename: `${p.slug}.jpg` },
        );
        mainImage = {
          _type: 'image',
          asset: { _type: 'reference', _ref: asset._id },
          alt: p.coverImageAlt ?? p.title,
        };
      } catch (error) {
        console.warn(`  (no cover image for "${p.title}": ${(error as Error).message})`);
      }
    }
    await client.createOrReplace({
      _id: p.id,
      _type: 'post',
      title: p.title,
      slug: { _type: 'slug', current: p.slug },
      excerpt: p.excerpt ?? undefined,
      mainImage,
      category: p.categoryId ? { _type: 'reference', _ref: p.categoryId } : undefined,
      tags: (p.tagIds ?? []).map(ref),
      authors: (p.authorIds ?? []).map(ref),
      publishedAt: p.publishedAt,
      featured: p.featured ?? false,
      body: p.body ?? [],
    });
    console.log(`✓ ${p.title}`);
  }

  console.log('\nDone! Now run `npm run sync` to pull it back into SQLite.');
}

main().catch((error) => {
  console.error('✗ Import failed:', error.message ?? error);
  process.exit(1);
});
