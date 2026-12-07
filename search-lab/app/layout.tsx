import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sightline Search Lab: simulate how search ranks and clicks your pages',
  description: 'A beta search index that ranks pages with BM25 and simulates impressions, clicks, CTR and average position, with plain-language reasons. A simulation: it never contacts Google.',
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: '#050505', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
