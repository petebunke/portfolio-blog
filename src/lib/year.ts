import { cacheLife } from 'next/cache';

/** The current year, for the footer copyright (refreshed daily). */
export async function currentYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}
