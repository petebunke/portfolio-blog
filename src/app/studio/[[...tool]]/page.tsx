// Sanity Studio, where you write and edit posts: http://localhost:3000/studio
import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { connection } from 'next/server';
import StudioClient from './StudioClient';
import { isSanityConfigured } from '@/sanity/env';

export const metadata: Metadata = {
  title: 'Studio',
  referrer: 'same-origin',
  robots: 'noindex',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

// The Studio is a browser app that handles its own /studio/... URLs, so this
// route is rendered on request rather than prerendered at build time.
async function RenderOnRequest() {
  await connection();
  return null;
}

export default function StudioPage() {
  return (
    <>
      <Suspense fallback={null}>
        <RenderOnRequest />
      </Suspense>
      {isSanityConfigured ? <StudioClient /> : <SetupInstructions />}
    </>
  );
}

function SetupInstructions() {
  return (
    <main
      style={{
        fontFamily: 'system-ui, sans-serif',
        maxWidth: 640,
        margin: '10vh auto',
        padding: 24,
        lineHeight: 1.6,
      }}
    >
      <h1>Connect Sanity to start editing</h1>
      <p>The Studio needs a Sanity project. In a terminal, in this folder, run:</p>
      <pre style={{ background: '#f4f4f5', padding: 12, borderRadius: 8 }}>
        npx sanity@latest init --env .env.local
      </pre>
      <p>
        Then restart <code>npm run dev</code> and reload this page. Full steps are in the
        README under “Connecting Sanity”.
      </p>
    </main>
  );
}
