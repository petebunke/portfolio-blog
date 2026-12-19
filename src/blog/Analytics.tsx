import Script from 'next/script';
import { site } from '@/lib/site';

/**
 * Google Analytics 4. Only loads on the live site (production builds), so your
 * own visits while running `npm run dev` aren't counted. The Studio isn't
 * tracked either: this is only in the public site's layout.
 */
export default function Analytics() {
  if (!site.gaId || process.env.NODE_ENV !== 'production') return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${site.gaId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${site.gaId}');`}
      </Script>
    </>
  );
}
