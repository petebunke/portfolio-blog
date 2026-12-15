// Read functions the pages use. Results are cached by Next.js and tagged with
// CONTENT_TAG; /api/sync clears that tag after pulling new content from Sanity,
// so the site updates without a rebuild.

import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import {
  readAllPosts,
  readCategories,
  readPostBySlug,
  readTags,
} from './db';

export const CONTENT_TAG = 'blog-content';

function cacheContent() {
  cacheTag(CONTENT_TAG);
  // Also refresh at least hourly, in case SQLite was updated outside the site
  // (for example by running `npm run sync` on the server).
  cacheLife('hours');
}

export async function getAllPosts() {
  'use cache';
  cacheContent();
  return readAllPosts();
}

export async function getPost(slug: string) {
  'use cache';
  cacheContent();
  return readPostBySlug(slug);
}

export async function getCategories() {
  'use cache';
  cacheContent();
  return readCategories();
}

export async function getTags() {
  'use cache';
  cacheContent();
  return readTags();
}
