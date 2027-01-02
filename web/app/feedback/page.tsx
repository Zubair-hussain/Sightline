import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { FeedbackForm } from '@/components/FeedbackForm';
import { OG_IMAGE } from '@/lib/meta';

const TITLE = 'Feedback: report a problem or share an idea';
const DESCRIPTION = 'Report a bug or a wrong audit result, suggest an idea or ask a question about Sightline. Your answers open as a ready GitHub issue.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/feedback' },
  openGraph: { type: 'website', url: '/feedback', title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};
export const dynamic = 'force-static';

export default function FeedbackPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="mail" eyebrow="Feedback" title="Tell us what to fix." lead="Found a problem, a wrong result or something missing? It goes straight to the Sightline project on GitHub."
          crumbs={[{ label: 'Feedback', href: '/feedback' }]} />
        <section className="tile tile-parchment page-body">
          <div className="inner narrow content-card"><FeedbackForm /></div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
