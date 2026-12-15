// Sanity connection settings, read from .env.local (see .env.example).
// NEXT_PUBLIC_ values are safe to expose: they only identify your project.

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '';
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2025-01-01';

/** True once a Sanity project ID has been added to .env.local. */
export const isSanityConfigured = projectId.length > 0;
