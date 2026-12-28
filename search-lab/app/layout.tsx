import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import { SITE_URL } from '@/lib/site';
import './globals.css';

/** Lexend, SIL Open Font License (fonts/OFL.txt). Served from this site, preloaded, with a fallback of the same size. */
const lexend = localFont({ src: './fonts/lexend-latin-v6.woff2', weight: '100 900', variable: '--font-lexend', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Sightline Search Lab: simulate how search ranks and clicks your pages',
  description: 'A beta search index that ranks pages with BM25 and simulates impressions, clicks, CTR and average position, with plain-language reasons. A simulation: it never contacts Google.',
  robots: { index: true, follow: true },
  icons: { icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/icon.svg', type: 'image/svg+xml' }], apple: { url: '/apple-touch-icon.png', sizes: '180x180' } },
  manifest: '/manifest.webmanifest',
  appleWebApp: { title: 'Search Lab', statusBarStyle: 'black' },
};
export const viewport: Viewport = { themeColor: '#050505', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (<html lang="en" className={lexend.variable}><body>{children}</body></html>);
}
