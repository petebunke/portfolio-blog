// Webhook that Sanity calls when you publish, unpublish or delete content.
// It copies the latest content into SQLite and refreshes the site's cache.
//
// Set it up in sanity.io/manage → API → Webhooks (see README):
//   URL:     https://YOUR-SITE/api/sync
//   Trigger: Create, Update, Delete
//   Secret:  the same value as SANITY_WEBHOOK_SECRET in your .env.local

import { revalidateTag } from 'next/cache';
import { type NextRequest, NextResponse } from 'next/server';
import { parseBody } from 'next-sanity/webhook';
import { CONTENT_TAG } from '@/lib/posts';
import { syncFromSanity } from '@/lib/sync';

export async function POST(request: NextRequest) {
  // Vercel can't change the database file on a live site; there, point the
  // Sanity webhook at a Vercel Deploy Hook instead (see README → Hosting).
  if (process.env.VERCEL === '1') {
    return NextResponse.json(
      {
        error:
          'On Vercel, content updates by redeploying. Point the Sanity webhook at a Vercel Deploy Hook instead.',
      },
      { status: 501 },
    );
  }
  const secret = process.env.SANITY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: 'SANITY_WEBHOOK_SECRET is not set on the server.' },
      { status: 500 },
    );
  }

  // Checks the request really came from Sanity, and waits a moment so the
  // change is visible to queries before we sync.
  const { isValidSignature } = await parseBody(request, secret, true);
  if (!isValidSignature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  try {
    const result = await syncFromSanity();
    revalidateTag(CONTENT_TAG, 'max');
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error('Sanity sync failed', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
