import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SITE_URL, REPO_URL } from '@/lib/content';
import './globals.css';
import { BackToTop } from '@/components/BackToTop';
import { AD_FREE_KEY } from '@/lib/ad-free';

/** The sidebar starts closed; this opens it before the first paint for visitors who chose that (see Sidebar). */
const SIDEBAR = `try{if(localStorage.getItem('sl.sidebarOpen')==='1')document.body.classList.remove('sb-collapsed')}catch(e){}`;

const ADSENSE_CLIENT = 'ca-pub-4022149996537615';
/** Loads AdSense, unless the visitor turned ads off with the key button in the sidebar (see AdKey) or the browser sends Global Privacy Control. */
const ADS = `(function(d){if(navigator.globalPrivacyControl)return;try{if(localStorage.getItem('${AD_FREE_KEY}')==='1')return}catch(e){}var s=d.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}';d.head.appendChild(s);})(document);`;
// GA4 (G-ZYH5HM0HG6) is loaded by this Tag Manager container's own Google tag. Adding gtag('config')
// here as well would count every page view twice. The /app page, which cannot use GTM, loads GA4 directly.
const GTM_ID = 'GTM-MQV8P8VM';

/** EEA, UK and Switzerland: analytics and ad cookies stay off until the visitor consents. */
const CONSENT_REGIONS = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];

/**
 * Google Consent Mode defaults, then Google Tag Manager. The defaults must run before any tag loads;
 * the AdSense consent message (Privacy & messaging) updates them when a visitor chooses.
 * Elsewhere ad use is on, except for browsers that send Global Privacy Control (an opt-out under US state laws).
 */
const TAGS = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500,region:${JSON.stringify(CONSENT_REGIONS)}});
var slAds=navigator.globalPrivacyControl?'denied':'granted';
gtag('consent','default',{ad_storage:slAds,ad_user_data:slAds,ad_personalization:slAds,analytics_storage:'granted'});
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`;

const title = 'Sightline: free website audit for SEO and speed';
const description =
  'Free, open-source website audit: SEO, speed, broken links, security and Open Graph checks with plain fixes. Web app plus Windows, macOS and Linux.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s · Sightline' },
  description,
  applicationName: 'Sightline',
  keywords: ['website audit', 'SEO audit', 'Lighthouse', 'Core Web Vitals', 'accessibility checker', 'broken link checker', 'hreflang checker', 'memory leak detector', 'code coverage', 'Cloudflare audit', 'iOS Safari testing', 'launch checklist', 'MCP server', 'Open Graph checker', 'og image checker', 'Twitter card validator', 'link preview test', 'sitemap generator', 'technical SEO audit', 'free SEO checker', 'site health score', 'AI Overviews', 'GEO', 'llms.txt', 'security headers check', 'exposed secrets scanner', 'weekly SEO report'],
  authors: [{ name: 'Zubair Hussain', url: 'https://github.com/Zubair-hussain' }],
  alternates: { canonical: '/', types: { 'text/plain': '/llms.txt' } },
  icons: { icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/assets/icon.svg', type: 'image/svg+xml' }], apple: { url: '/apple-touch-icon.png', sizes: '180x180' } },
  manifest: '/manifest.webmanifest',
  appleWebApp: { title: 'Sightline', statusBarStyle: 'black' },
  openGraph: {
    type: 'website', url: '/', siteName: 'Sightline', title: 'Sightline: free website audit',
    description,
    images: [{ url: '/assets/og.png', width: 1280, height: 640, alt: 'Sightline — Every detail. Audited.' }],
  },
  twitter: { card: 'summary_large_image', title: 'Sightline: free website audit', description, images: ['/assets/og.png'] },
  robots: { index: true, follow: true },
  // Site ownership for Google Search Console and Bing Webmaster Tools; set at build time (see web/.env.example).
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : undefined,
  },
};

export const viewport: Viewport = { themeColor: '#000000', width: 'device-width', initialScale: 1 };

/** The name and logo Google may show next to our results. */
const organization = { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: 'Sightline', url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 }, sameAs: [REPO_URL] };

const software = {
  '@type': 'SoftwareApplication',
  name: 'Sightline',
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Windows, macOS, Linux, Web',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  license: 'https://opensource.org/licenses/MIT',
  codeRepository: REPO_URL,
  url: SITE_URL,
  description,
  publisher: { '@id': `${SITE_URL}/#org` },
};

const jsonLd = { '@context': 'https://schema.org', '@graph': [organization, software] };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Consent defaults, then Google Tag Manager (which loads GA4) — first, so no tag runs before consent is set. */}
        <script dangerouslySetInnerHTML={{ __html: TAGS }} />
        {/* Design tokens shared with the desktop app (copied to public/app at build time). */}
        <link rel="preload" href="/app/assets/fonts/lexend-latin-v6.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="stylesheet" href="/app/styles.css" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {/* Google AdSense (site pages only; the /app audit tool keeps its strict self-only CSP). */}
        <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
        <script dangerouslySetInnerHTML={{ __html: ADS }} />
        {/* Zubair Chat (zubair-agent.vercel.app): live chat with an AI assistant; replies come from /admin there.
            Site pages only: the /app audit tool keeps its strict self-only CSP. No cookies are used by the widget. */}
        <script
          src="https://zubair-agent.vercel.app/widget/widget.js"
          data-color="blue"
          data-name="Zubair"
          data-fullname="Zubair Hussain"
          data-quick="Is Sightline free?|Which audits does it run?|Is there an npm package?|What free tools are there?|I found a bug"
          defer
        />
      </head>
      <body className="platform-web site sb-collapsed" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: SIDEBAR }} />
        {/* Google Tag Manager for visitors without JavaScript. */}
        <noscript><iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} title="Google Tag Manager" /></noscript>
        {children}
        <BackToTop />
      </body>
    </html>
  );
}
