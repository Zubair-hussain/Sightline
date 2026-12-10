import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { OgTool } from '@/components/OgTool';
import { SITE_URL } from '@/lib/content';

const TITLE = 'Free Open Graph checker: preview links on Facebook, X, LinkedIn and WhatsApp';
const DESCRIPTION = 'Paste a page address and see how its link looks when shared on Facebook, LinkedIn, X, WhatsApp and Slack. Sightline checks every og: and twitter: tag, tests the preview image and gives you the fixed tags to paste. Free, no sign-up.';

export const metadata: Metadata = {
  ...pageMeta({ title: "Free Open Graph checker and link preview · Sightline", description: "See how your link looks on Facebook, LinkedIn, X and WhatsApp. Checks every og: and twitter: tag, tests the image and gives fixed tags. Free.", path: "/tools/og-checker" }),
  keywords: ['Open Graph checker', 'og image checker', 'link preview checker', 'og tags test', 'Twitter card validator', 'Facebook share preview', 'LinkedIn post inspector', 'WhatsApp link preview not showing'],
};
export const dynamic = 'force-static';

const FAQ = [
  { q: 'Why does my link show no image on WhatsApp or Facebook?', a: 'Usually the og:image tag is missing, uses a relative address, points at an image that returns an error, or the image is too large. WhatsApp and Slack may skip images over about 600 KB; Facebook ignores images over 8 MB. The checker tests all of these.' },
  { q: 'What size should an Open Graph image be?', a: '1200 by 630 pixels (a 1.91 to 1 ratio), as a PNG or JPEG, ideally under 600 KB. Declare og:image:width and og:image:height so platforms can show the card without downloading the image first.' },
  { q: 'Do I need Twitter card tags if I have Open Graph?', a: 'X reads og:title, og:description and og:image when its own tags are missing, but it needs twitter:card set to summary_large_image to show a large image. Add that one tag at least.' },
  { q: 'I fixed the tags. Why does the old preview still show?', a: 'Platforms cache previews. Use the Facebook Sharing Debugger or the LinkedIn Post Inspector to fetch the page again; X and WhatsApp refresh on their own after a while.' },
];

export default function OgChecker() {
  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Sightline Open Graph checker', url: `${SITE_URL}/tools/og-checker`,
      applicationCategory: 'DeveloperApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: 'Previews how a link looks on Facebook, LinkedIn, X, WhatsApp and Slack, checks Open Graph and Twitter card tags and the preview image, and suggests fixed tags.',
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="share" eyebrow="Free tool" title="Open Graph checker." lead="See exactly how your link looks when someone shares it on Facebook, LinkedIn, X or WhatsApp, and get the tags that fix it."
          crumbs={[{ label: 'Tools', href: '/#tools' }, { label: 'Open Graph checker', href: '/tools/og-checker' }]} />
        <section className="tile tile-parchment page-body">
          <div className="inner narrow content-card">
            <OgTool />
            <div className="prose smt-notes">
              <h2>What it checks</h2>
              <ul>
                <li><strong>Every preview tag.</strong> og:title, og:description, og:image, og:url, og:type, og:site_name, og:locale and the X (Twitter) card tags, including duplicates and lengths.</li>
                <li><strong>The image itself.</strong> Whether it loads, is really an image, is a format every platform shows, and is small enough for WhatsApp and Slack.</li>
                <li><strong>The address.</strong> Whether og:url matches the canonical link, so likes and shares count on one page.</li>
                <li><strong>A fix you can paste.</strong> A complete, correct set of tags built from what your page already has.</li>
              </ul>
              <h2>Questions</h2>
              {FAQ.map((f) => (<div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>))}
              <p>Want the background? Read <a href="/guides/open-graph-tags">the Open Graph tags guide</a>. Want everything checked at once? <a href="/app">Run a full audit</a>.</p>
            </div>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter />
    </>
  );
}
