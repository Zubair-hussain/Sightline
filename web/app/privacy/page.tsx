import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { Markdown } from '@/components/Markdown';
import { readPrivacy } from '@/lib/privacy';

export const metadata: Metadata = {
  ...pageMeta({ title: "Privacy policy · Sightline", description: "The desktop app keeps your audits on your computer, with no ads or analytics. The website uses Google Analytics and ads only with your consent.", path: "/privacy" }),
};

export default function PrivacyPage() {
  const { markdown } = readPrivacy();
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="lock" eyebrow="Legal" title="Privacy policy" lead={<>Also available as a <a className="text-link" href="/Sightline-Privacy-Policy.pdf">PDF</a>.</>} crumbs={[{ label: 'Privacy policy', href: '/privacy' }]} />
        <section className="tile tile-parchment legal-page page-body">
          <div className="inner narrow content-card">
            <div className="prose">
              <Markdown source={markdown} skipTitle />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
