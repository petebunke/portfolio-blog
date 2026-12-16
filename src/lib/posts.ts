// Read functions the pages use.
//
// In production, results are cached by Next.js and tagged with CONTENT_TAG;
// /api/sync clears that tag after pulling new content from Sanity, so the site
// updates without a rebuild.
//
// In development (`npm run dev`) nothing is cached, so every page load reads
// SQLite fresh and you see your changes as soon as they're synced.

import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import {
  readAllPosts,
  readCategories,
  readPostBySlug,
  readProfile,
  readTags,
} from './db';

export const CONTENT_TAG = 'blog-content';

const isDev = process.env.NODE_ENV === 'development';

function cacheContent() {
  cacheTag(CONTENT_TAG);
  // Also refresh at least hourly, in case SQLite was updated outside the site
  // (for example by running `npm run sync` on the server).
  cacheLife('hours');
}

async function cachedAllPosts() {
  'use cache';
  cacheContent();
  return readAllPosts();
}

async function cachedPost(slug: string) {
  'use cache';
  cacheContent();
  return readPostBySlug(slug);
}

async function cachedCategories() {
  'use cache';
  cacheContent();
  return readCategories();
}

async function cachedTags() {
  'use cache';
  cacheContent();
  return readTags();
}

async function cachedProfile() {
  'use cache';
  cacheContent();
  return readProfile();
}

export const getAllPosts = isDev ? async () => readAllPosts() : cachedAllPosts;
export const getPost = isDev ? async (slug: string) => readPostBySlug(slug) : cachedPost;
export const getCategories = isDev ? async () => readCategories() : cachedCategories;
export const getTags = isDev ? async () => readTags() : cachedTags;
export const getProfile = isDev ? async () => readProfile() : cachedProfile;
