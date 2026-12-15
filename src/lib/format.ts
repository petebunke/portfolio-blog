// Small display helpers shared by server and client components.

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Ask Sanity's image CDN for a resized, modern-format version of an image.
 * Other image URLs are returned unchanged.
 */
export function imageUrl(url: string | null, width: number) {
  if (!url) return null;
  if (!url.startsWith('https://cdn.sanity.io/')) return url;
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}w=${width}&fit=max&auto=format`;
}
