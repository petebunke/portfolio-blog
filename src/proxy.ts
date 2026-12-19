// Trailing slashes, and old folders on the assets server.
//
// This site's own pages drop a trailing slash (/search/ -> /search), as Next.js
// normally does. Any other address without a file extension is treated as an
// old folder on assets.petebunke.com (an old page, an HTML email...): it gets a
// trailing slash and is fetched from there, while the address bar keeps
// showing petebunke.com. The slash matters: those pages load their images and
// CSS relative to the folder. Files (anything with an extension) are handled
// by the fallback rewrite in next.config.ts.
import { NextResponse, type NextRequest } from 'next/server';

const ASSETS_ORIGIN = 'https://assets.petebunke.com';
// The first part of this site's own page addresses.
const SITE_PAGE = /^\/(?:blog|category|tag|search|studio|api)(?:\/|$)/;

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === '/') return NextResponse.next();

  if (pathname.endsWith('/')) {
    if (SITE_PAGE.test(pathname)) {
      // A plain URL: Next.js's own URL object would put the slash back.
      const url = new URL(request.url);
      url.pathname = pathname.replace(/\/+$/, '');
      return NextResponse.redirect(url, 308);
    }
    return NextResponse.rewrite(new URL(pathname + search, ASSETS_ORIGIN));
  }

  if (SITE_PAGE.test(pathname)) return NextResponse.next();
  // An old folder: add the slash (then the branch above fetches it).
  const url = new URL(request.url);
  url.pathname = `${pathname}/`;
  return NextResponse.redirect(url, 308);
}

export const config = {
  // Only addresses without a file extension, skipping Next.js's own (/_next/...).
  matcher: '/((?!_)(?:[^.]*/)?[^./]*/?)',
};
