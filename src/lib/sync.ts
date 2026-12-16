// Copies published content from Sanity into SQLite.
//
// Used by `npm run sync`, by `npm run build`, and by the /api/sync webhook that
// Sanity calls whenever you publish.

import { createClient } from '@sanity/client';
import { apiVersion, dataset, isSanityConfigured, projectId } from '../sanity/env';
import { isEmpty, replaceContent } from './db';
import type { ContentSnapshot } from './types';

const SNAPSHOT_QUERY = /* groq */ `{
  "categories": *[_type == "category" && defined(slug.current)]
    | order(coalesce(order, 9999) asc, title asc) {
      "id": _id, title, "slug": slug.current, description, "sortOrder": order
    },
  "tags": *[_type == "tag" && defined(slug.current)] {
    "id": _id, title, "slug": slug.current
  },
  "profile": *[_type == "profile" && _id == "profile"][0] {
    "workExperience": coalesce(workExperience[] {
      "company": coalesce(company, ""),
      "role": coalesce(role, ""),
      "dates": coalesce(dates, "")
    }, []),
    objective,
    "education": select(defined(education) => {
      "degree": coalesce(education.degree, ""),
      "schools": coalesce(education.schools, []),
      "honors": education.honors
    }),
    strengths,
    "resume": resume.asset-> {
      url,
      size,
      "filename": originalFilename
    },
    resumeLink
  },
  "authors": *[_type == "author"] {
    "id": _id, name, "slug": slug.current, "avatarUrl": image.asset->url
  },
  "posts": *[_type == "post" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()]
    | order(publishedAt desc) {
      "id": _id,
      title,
      "slug": slug.current,
      excerpt,
      "coverImageUrl": mainImage.asset->url,
      "coverImageAlt": mainImage.alt,
      "coverImageLink": mainImage.link,
      "videoUrl": video,
      scrollCover,
      "categoryId": category._ref,
      "tagIds": tags[]._ref,
      "authorIds": authors[]._ref,
      publishedAt,
      featured,
      body[] {
        ...,
        _type == "image" => {
          ...,
          "url": asset->url,
          "dimensions": asset->metadata.dimensions
        }
      }
    }
}`;

export function getSanityClient(token?: string) {
  if (!isSanityConfigured) {
    throw new Error(
      'Sanity is not configured. Add NEXT_PUBLIC_SANITY_PROJECT_ID to .env.local (see README).',
    );
  }
  return createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false, // always fetch the freshest published content
    perspective: 'published', // never include unpublished drafts
    token: token ?? process.env.SANITY_API_READ_TOKEN,
  });
}

export type SyncResult = {
  posts: number;
  categories: number;
  tags: number;
  authors: number;
  skipped?: string;
};

/**
 * Fetch everything from Sanity and replace the SQLite content with it.
 *
 * Safety net: if Sanity has no posts yet but SQLite does, nothing is replaced
 * (so connecting a brand-new, empty Sanity project doesn't wipe the site).
 * Pass `{ force: true }` to sync anyway.
 */
export async function syncFromSanity(options: { force?: boolean } = {}): Promise<SyncResult> {
  const snapshot = await getSanityClient().fetch<ContentSnapshot>(SNAPSHOT_QUERY);

  const result: SyncResult = {
    posts: snapshot.posts.length,
    categories: snapshot.categories.length,
    tags: snapshot.tags.length,
    authors: snapshot.authors.length,
  };

  if (snapshot.posts.length === 0 && !isEmpty() && !options.force) {
    result.skipped =
      'Sanity has no published posts yet, so the existing SQLite content was kept. ' +
      'Run `npm run sanity:import-demo` to copy the demo posts into Sanity, ' +
      'or `npm run sync -- --force` to sync anyway.';
    return result;
  }

  replaceContent(snapshot, 'sanity');
  return result;
}
