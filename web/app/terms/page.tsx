import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { Markdown } from '@/components/Markdown';
import { readTerms } from '@/lib/terms';

export const metadata: Metadata = {
  ...pageMeta({ title: "Terms of use · Sightline", description: "Terms for the Sightline desktop app, web app, command line and MCP server: what the app can access, no warranty and no liability for any loss.", path: "/terms" }),
};

export default function TermsPage() {
  const { markdown } = readTerms();
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="doc" eyebrow="Legal" title="Terms of use" lead={<>These terms also appear in the installers and when the desktop app first starts.</>} crumbs={[{ label: 'Terms of use', href: '/terms' }]} />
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
