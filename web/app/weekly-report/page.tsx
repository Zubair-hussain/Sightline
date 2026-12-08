import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { WeeklySignup } from '@/components/WeeklySignup';
import { SITE_URL } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Free weekly website audit report by email',
  description: 'Get a Sightline audit of your website in your inbox every week: your score, what changed since last time and the three issues worth fixing first. Free, with one-click unsubscribe.',
  keywords: ['weekly SEO report', 'website audit email', 'weekly website audit', 'SEO score tracking', 'free SEO report'],
  alternates: { canonical: '/weekly-report' },
  openGraph: { type: 'website', url: '/weekly-report', title: 'Free weekly website audit report by email', images: ['/assets/og.png'] },
};
export const dynamic = 'force-static';

export default function WeeklyReport() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Weekly website audit report',
    url: `${SITE_URL}/weekly-report`,
    description: 'A weekly emailed audit of one website: score, change since last week and the top issues to fix.',
  };
  return (
    <>
      <SiteHeader />
      <main>
        <section className="tile tile-parchment blog-hero">
          <div className="inner narrow">
            <p className="eyebrow">Sightline · Free</p>
            <h1 className="display-lg">Your audit, every week.</h1>
            <p className="lead">Tell us your site. Each week Sightline audits it and emails you the score, what changed since last time and the three issues to fix first.</p>
          </div>
        </section>
        <section className="tile tile-light">
          <div className="inner narrow">
            <WeeklySignup />
            <div className="prose wk-notes">
              <h2>What happens next</h2>
              <ol>
                <li>You confirm your address from a link we email you.</li>
                <li>Within a week the first report arrives, then one more each week.</li>
                <li>Every email has an unsubscribe link. One click and it stops.</li>
              </ol>
              <p>We keep your name, email and site address for this and nothing else. Details are in the <a href="/privacy">privacy policy</a>. Prefer a one-off check? <a href="/app">Run an audit now</a>.</p>
            </div>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter />
    </>
  );
}
