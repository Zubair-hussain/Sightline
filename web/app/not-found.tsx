import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { AuditWorker } from '@/components/AuditWorker';

export const metadata: Metadata = {
  title: { absolute: 'Page not found · Sightline' },
  description: 'This page does not exist. Go back to the Sightline home page or run a free website audit.',
  // The layout's canonical points at the home page, which would be wrong for an address that does not exist.
  alternates: { canonical: null },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="nf">
        <div className="nf-copy">
          <h1>Page not found.</h1>
          <p>Our auditor checks every page that comes past. This one never arrived: the address may be mistyped, or the page has moved.</p>
          <div className="nf-actions">
            <a className="btn btn-primary" href="/">Go to the home page</a>
            <a className="btn btn-secondary" href="/app">Audit a website</a>
          </div>
        </div>
        <div className="nf-scene"><AuditWorker /></div>
      </main>
      <SiteFooter />
    </>
  );
}
