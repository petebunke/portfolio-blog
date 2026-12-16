// SQLite storage for the blog.
//
// The website only ever reads from this database. Content gets into it in one
// of two ways:
//   1. Demo content (src/lib/seed-data.ts), used until Sanity is connected.
//   2. A sync from Sanity (src/lib/sync.ts), which replaces everything with
//      whatever is published in your Sanity Studio.
//
// This file has no Next.js-specific code so the command-line scripts in
// /scripts can use it too.

import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { defaultProfile } from './profile-defaults';
import type {
  Author,
  Category,
  ContentSnapshot,
  PortableTextBlock,
  Post,
  PostSummary,
  Profile,
  Tag,
} from './types';

const DB_PATH = process.env.SQLITE_PATH || path.join(process.cwd(), 'data', 'blog.db');

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS categories (
    id          TEXT PRIMARY KEY,
    slug        TEXT NOT NULL UNIQUE,
    title       TEXT NOT NULL,
    description TEXT,
    sort_order  INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS tags (
    id    TEXT PRIMARY KEY,
    slug  TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS authors (
    id         TEXT PRIMARY KEY,
    name       TEXT NOT NULL,
    slug       TEXT NOT NULL,
    avatar_url TEXT
  );

  CREATE TABLE IF NOT EXISTS posts (
    id              TEXT PRIMARY KEY,
    slug            TEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL,
    excerpt         TEXT NOT NULL DEFAULT '',
    cover_image_url TEXT,
    cover_image_alt TEXT,
    cover_image_link TEXT,
    video_url       TEXT,
    scroll_cover    INTEGER NOT NULL DEFAULT 0,
    category_id     TEXT REFERENCES categories(id) ON DELETE SET NULL,
    published_at    TEXT NOT NULL,
    featured        INTEGER NOT NULL DEFAULT 0,
    reading_minutes INTEGER NOT NULL DEFAULT 1,
    body_json       TEXT NOT NULL DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS post_authors (
    post_id   TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    author_id TEXT NOT NULL REFERENCES authors(id) ON DELETE CASCADE,
    position  INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (post_id, author_id)
  );

  CREATE TABLE IF NOT EXISTS post_tags (
    post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    tag_id  TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, tag_id)
  );

  CREATE TABLE IF NOT EXISTS meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS posts_published_at ON posts(published_at DESC);
`;

let db: Database.Database | null = null;

// On Vercel, the database file is built into each deploy and the server can't
// change files, so the site only reads it. (The build step that fills it sets
// SQLITE_WRITE=1.) Everywhere else it's read and written as usual.
const READ_ONLY = process.env.VERCEL === '1' && process.env.SQLITE_WRITE !== '1';

export function getDb(): Database.Database {
  if (db) return db;
  if (READ_ONLY) {
    db = new Database(DB_PATH, { readonly: true, fileMustExist: true });
    return db;
  }
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('busy_timeout = 5000');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  // Databases created before a column existed get it added here.
  const postColumns = new Set(
    (db.prepare('PRAGMA table_info(posts)').all() as { name: string }[]).map((c) => c.name),
  );
  if (!postColumns.has('cover_image_link'))
    db.exec('ALTER TABLE posts ADD COLUMN cover_image_link TEXT');
  if (!postColumns.has('video_url')) db.exec('ALTER TABLE posts ADD COLUMN video_url TEXT');
  if (!postColumns.has('scroll_cover'))
    db.exec('ALTER TABLE posts ADD COLUMN scroll_cover INTEGER NOT NULL DEFAULT 0');
  return db;
}

/** True when the database has no posts yet. */
export function isEmpty(): boolean {
  const row = getDb().prepare('SELECT COUNT(*) AS n FROM posts').get() as {
    n: number;
  };
  return row.n === 0;
}

export function getMeta(key: string): string | null {
  const row = getDb().prepare('SELECT value FROM meta WHERE key = ?').get(key) as
    { value: string } | undefined;
  return row?.value ?? null;
}

// ---------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------

/** Rough reading time: plain-text word count / 200 words per minute. */
function readingMinutes(body: PortableTextBlock[]): number {
  let words = 0;
  for (const block of body) {
    if (block._type !== 'block' || !Array.isArray(block.children)) continue;
    for (const child of block.children as { text?: string }[]) {
      words += (child.text ?? '').split(/\s+/).filter(Boolean).length;
    }
  }
  return Math.max(1, Math.round(words / 200));
}

/**
 * Replace ALL blog content with the given snapshot, inside one transaction.
 * If anything fails, the database is left exactly as it was.
 */
export function replaceContent(snapshot: ContentSnapshot, source: string) {
  const conn = getDb();

  const write = conn.transaction(() => {
    conn.exec(`
      DELETE FROM post_tags;
      DELETE FROM post_authors;
      DELETE FROM posts;
      DELETE FROM tags;
      DELETE FROM authors;
      DELETE FROM categories;
    `);

    const insertCategory = conn.prepare(
      `INSERT INTO categories (id, slug, title, description, sort_order)
       VALUES (@id, @slug, @title, @description, @sortOrder)`,
    );
    snapshot.categories.forEach((c, index) =>
      insertCategory.run({
        id: c.id,
        slug: c.slug,
        title: c.title,
        description: c.description ?? null,
        sortOrder: c.sortOrder ?? index,
      }),
    );

    const insertTag = conn.prepare(
      'INSERT INTO tags (id, slug, title) VALUES (@id, @slug, @title)',
    );
    snapshot.tags.forEach((t) => insertTag.run(t));

    const insertAuthor = conn.prepare(
      `INSERT INTO authors (id, name, slug, avatar_url)
       VALUES (@id, @name, @slug, @avatarUrl)`,
    );
    snapshot.authors.forEach((a) =>
      insertAuthor.run({
        id: a.id,
        name: a.name,
        slug: a.slug || a.id,
        avatarUrl: a.avatarUrl ?? null,
      }),
    );

    // Ignore references to things that were deleted in the CMS.
    const categoryIds = new Set(snapshot.categories.map((c) => c.id));
    const tagIds = new Set(snapshot.tags.map((t) => t.id));
    const authorIds = new Set(snapshot.authors.map((a) => a.id));

    const insertPost = conn.prepare(
      `INSERT INTO posts (id, slug, title, excerpt, cover_image_url, cover_image_alt,
                          cover_image_link, video_url, scroll_cover, category_id, published_at, featured,
                          reading_minutes, body_json)
       VALUES (@id, @slug, @title, @excerpt, @coverImageUrl, @coverImageAlt,
               @coverImageLink, @videoUrl, @scrollCover, @categoryId, @publishedAt, @featured,
               @readingMinutes, @bodyJson)`,
    );
    const insertPostAuthor = conn.prepare(
      'INSERT OR IGNORE INTO post_authors (post_id, author_id, position) VALUES (?, ?, ?)',
    );
    const insertPostTag = conn.prepare(
      'INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)',
    );

    for (const p of snapshot.posts) {
      const body = p.body ?? [];
      insertPost.run({
        id: p.id,
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt ?? '',
        coverImageUrl: p.coverImageUrl ?? null,
        coverImageAlt: p.coverImageAlt ?? null,
        coverImageLink: p.coverImageLink?.trim() || null,
        videoUrl: p.videoUrl?.trim() || null,
        scrollCover: p.scrollCover ? 1 : 0,
        categoryId: p.categoryId && categoryIds.has(p.categoryId) ? p.categoryId : null,
        publishedAt: p.publishedAt,
        featured: p.featured ? 1 : 0,
        readingMinutes: readingMinutes(body),
        bodyJson: JSON.stringify(body),
      });
      (p.authorIds ?? [])
        .filter((id) => authorIds.has(id))
        .forEach((id, i) => insertPostAuthor.run(p.id, id, i));
      (p.tagIds ?? []).filter((id) => tagIds.has(id)).forEach((id) => insertPostTag.run(p.id, id));
    }

    // The résumé sections are stored as one JSON value.
    if (snapshot.profile) {
      conn
        .prepare(
          `INSERT INTO meta (key, value) VALUES ('profile', ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        )
        .run(JSON.stringify(snapshot.profile));
    } else {
      conn.prepare("DELETE FROM meta WHERE key = 'profile'").run();
    }

    conn
      .prepare(
        `INSERT INTO meta (key, value) VALUES ('source', ?), ('updated_at', ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      )
      .run(source, new Date().toISOString());
  });

  // "immediate" grabs the write lock up front, so two processes can't
  // interleave writes.
  write.immediate();
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

type PostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  cover_image_link: string | null;
  video_url: string | null;
  scroll_cover: number;
  published_at: string;
  featured: number;
  reading_minutes: number;
  body_json?: string;
  category_id: string | null;
  category_slug: string | null;
  category_title: string | null;
  category_description: string | null;
};

const POST_COLUMNS = `
  p.id, p.slug, p.title, p.excerpt, p.cover_image_url, p.cover_image_alt, p.cover_image_link,
  p.video_url, p.scroll_cover,
  p.published_at, p.featured, p.reading_minutes,
  c.id AS category_id, c.slug AS category_slug, c.title AS category_title,
  c.description AS category_description
`;

function loadRelations(postIds: string[]) {
  const authorsByPost = new Map<string, Author[]>();
  const tagsByPost = new Map<string, Tag[]>();
  if (postIds.length === 0) return { authorsByPost, tagsByPost };

  const conn = getDb();
  const placeholders = postIds.map(() => '?').join(',');

  const authorRows = conn
    .prepare(
      `SELECT pa.post_id, a.id, a.name, a.slug, a.avatar_url
       FROM post_authors pa JOIN authors a ON a.id = pa.author_id
       WHERE pa.post_id IN (${placeholders})
       ORDER BY pa.position`,
    )
    .all(...postIds) as {
    post_id: string;
    id: string;
    name: string;
    slug: string;
    avatar_url: string | null;
  }[];
  for (const r of authorRows) {
    const list = authorsByPost.get(r.post_id) ?? [];
    list.push({ id: r.id, name: r.name, slug: r.slug, avatarUrl: r.avatar_url });
    authorsByPost.set(r.post_id, list);
  }

  const tagRows = conn
    .prepare(
      `SELECT pt.post_id, t.id, t.slug, t.title
       FROM post_tags pt JOIN tags t ON t.id = pt.tag_id
       WHERE pt.post_id IN (${placeholders})
       ORDER BY t.title`,
    )
    .all(...postIds) as { post_id: string; id: string; slug: string; title: string }[];
  for (const r of tagRows) {
    const list = tagsByPost.get(r.post_id) ?? [];
    list.push({ id: r.id, slug: r.slug, title: r.title });
    tagsByPost.set(r.post_id, list);
  }

  return { authorsByPost, tagsByPost };
}

function toSummary(
  row: PostRow,
  authorsByPost: Map<string, Author[]>,
  tagsByPost: Map<string, Tag[]>,
): PostSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImageUrl: row.cover_image_url,
    coverImageAlt: row.cover_image_alt,
    coverImageLink: row.cover_image_link,
    videoUrl: row.video_url,
    scrollCover: row.scroll_cover === 1,
    publishedAt: row.published_at,
    featured: row.featured === 1,
    readingMinutes: row.reading_minutes,
    category: row.category_id
      ? {
          id: row.category_id,
          slug: row.category_slug!,
          title: row.category_title!,
          description: row.category_description,
        }
      : null,
    authors: authorsByPost.get(row.id) ?? [],
    tags: tagsByPost.get(row.id) ?? [],
  };
}

/** All posts in chronological order (oldest first), without their bodies. */
export function readAllPosts(): PostSummary[] {
  const rows = getDb()
    .prepare(
      `SELECT ${POST_COLUMNS}
       FROM posts p LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.published_at ASC, p.title ASC`,
    )
    .all() as PostRow[];
  const { authorsByPost, tagsByPost } = loadRelations(rows.map((r) => r.id));
  return rows.map((r) => toSummary(r, authorsByPost, tagsByPost));
}

export function readPostBySlug(slug: string): Post | null {
  const row = getDb()
    .prepare(
      `SELECT ${POST_COLUMNS}, p.body_json
       FROM posts p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ?`,
    )
    .get(slug) as PostRow | undefined;
  if (!row) return null;
  const { authorsByPost, tagsByPost } = loadRelations([row.id]);
  return {
    ...toSummary(row, authorsByPost, tagsByPost),
    body: JSON.parse(row.body_json ?? '[]'),
  };
}

export function readCategories(): Category[] {
  return getDb()
    .prepare('SELECT id, slug, title, description FROM categories ORDER BY sort_order, title')
    .all() as Category[];
}

export function readTags(): Tag[] {
  return getDb().prepare('SELECT id, slug, title FROM tags ORDER BY title').all() as Tag[];
}

/** Work experience, education and résumé PDF (defaults until set in Sanity). */
export function readProfile(): Profile {
  const json = getMeta('profile');
  if (!json) return defaultProfile;
  const profile = JSON.parse(json) as Partial<Profile>;
  return {
    ...defaultProfile,
    ...profile,
    // A Résumé document saved before these fields existed doesn't have them
    // yet: show the built-in text until they're filled in.
    objective: profile.objective ?? defaultProfile.objective,
    strengths: profile.strengths ?? defaultProfile.strengths,
  };
}
