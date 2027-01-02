import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { WeeklySignup } from '@/components/WeeklySignup';
import { SITE_URL } from '@/lib/content';

export const metadata: Metadata = {
  ...pageMeta({ title: "Free weekly website audit by email · Sightline", description: "Get your website score, what changed and the three issues to fix first in your inbox every week. Free, with one-click unsubscribe.", path: "/weekly-report" }),
  keywords: ['weekly SEO report', 'website audit email', 'weekly website audit', 'SEO score tracking', 'free SEO report'],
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
        <PageHero icon="mail" eyebrow="Free" title="Your audit, every week." lead="Tell us your site. Each week Sightline audits it and emails you the score, what changed since last time and the three issues to fix first." crumbs={[{ label: 'Weekly report', href: '/weekly-report' }]} />
        <section className="tile tile-parchment page-body">
          <div className="inner narrow content-card">
            <WeeklySignup />
            <div className="prose wk-notes">
              <h2>What happens next</h2>
              <ol>
                <li>You sign up here with your name, email and site.</li>
                <li>We email you a confirmation link. Press the button in it, or no report is sent.</li>
                <li>You pick a weekday and a time. Reports arrive on that day only, around that hour (5:20 pm means about 5 pm, 5:45 pm means about 6 pm).</li>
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
