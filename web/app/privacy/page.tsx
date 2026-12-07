import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { Markdown } from '@/components/Markdown';
import { readPrivacy } from '@/lib/privacy';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How Sightline handles data: the desktop app stores everything on your computer with no ads or analytics; the website uses Google Analytics, AdSense and a live chat, with consent where required.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  const { markdown } = readPrivacy();
  return (
    <>
      <SiteHeader />
      <main>
        <section className="tile tile-light legal-page">
          <div className="inner narrow">
            <p className="eyebrow">Sightline</p>
            <h1 className="display-lg">Privacy policy</h1>
            <p className="caption muted">Also available as a <a className="text-link" href="/Sightline-Privacy-Policy.pdf">PDF</a>.</p>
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
