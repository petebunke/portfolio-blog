// Helpers for YouTube links pasted into Sanity.

/** The video ID from any common YouTube link, or null if it isn't one. */
export function youtubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^(www\.|m\.)/, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = u.pathname.slice(1);
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id =
        u.searchParams.get('v') ??
        u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ??
        null;
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** YouTube's thumbnail image for a video. */
export function youtubeThumbnail(
  id: string,
  size: 'maxresdefault' | 'hqdefault' = 'maxresdefault',
) {
  return `https://i.ytimg.com/vi/${id}/${size}.jpg`;
}
