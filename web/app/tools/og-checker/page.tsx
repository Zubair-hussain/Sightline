import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { OgTool } from '@/components/OgTool';
import { OG_MAKER_REPO, OG_MAKER_SITE, SITE_URL } from '@/lib/content';

const SHARE = '/assets/og-maker/og-image-generator.jpg';

export const metadata: Metadata = {
  ...pageMeta({
    title: 'Free Open Graph checker and OG image generator · Sightline',
    description: 'See how your link looks on Facebook, LinkedIn, X and WhatsApp and get fixed tags. No picture? Generate a 1200 x 630 one from your title. Free.',
    path: '/tools/og-checker', image: SHARE,
  }),
  keywords: ['Open Graph checker', 'OG image generator', 'Open Graph image generator', 'social share image generator', 'og image checker', 'link preview checker', 'og tags test', 'Twitter card validator', 'Facebook share preview', 'LinkedIn post inspector', 'WhatsApp link preview not showing'],
};
export const dynamic = 'force-static';

const FAQ = [
  { q: 'Why does my link show no image on WhatsApp or Facebook?', a: 'Usually the og:image tag is missing, uses a relative address, points at an image that returns an error, or the image is too large. WhatsApp and Slack may skip images over about 600 KB; Facebook ignores images over 8 MB. The checker tests all of these.' },
  { q: 'What size should an Open Graph image be?', a: '1200 by 630 pixels (a 1.91 to 1 ratio), as a PNG or JPEG, ideally under 600 KB. Declare og:image:width and og:image:height so platforms can show the card without downloading the image first.' },
  { q: 'Do I need Twitter card tags if I have Open Graph?', a: 'X reads og:title, og:description and og:image when its own tags are missing, but it needs twitter:card set to summary_large_image to show a large image. Add that one tag at least.' },
  { q: 'How do I make an OG image for free?', a: 'Choose Generate an image above and type your title. Change the picture in plain words, such as darker or bigger title, then save it. There is no account, no daily limit and no watermark.' },
  { q: 'Is the title I type for a picture uploaded?', a: 'No. Your browser downloads a small model once, about 1 MB, then reads the title and draws the picture itself. Checking a link is different: our server has to open that page to read its tags.' },
  { q: 'Should I save the picture as JPEG or PNG?', a: 'JPEG for link previews. It is about ten times smaller here, which keeps it well under 600 KB. PNG keeps every pixel, and SVG is for editing in a design app.' },
  { q: 'Which languages can go on the picture?', a: 'Any language, including Arabic, Urdu and Hindi. The model reads English only, so choose the topic yourself for other languages.' },
  { q: 'I fixed the tags. Why does the old preview still show?', a: 'Platforms cache previews. Use the Facebook Sharing Debugger or the LinkedIn Post Inspector to fetch the page again; X and WhatsApp refresh on their own after a while.' },
];

const EXAMPLES = [
  { file: 'software-release', title: 'Version 4 is here: faster builds, smaller bundles', how: 'futuristic, dark blue' },
  { file: 'recipe', title: 'Sourdough starter for complete beginners', how: 'left to the model' },
  { file: 'running', title: 'Your first 10K: an eight-week running plan', how: 'bold, orange' },
];

export default function OgChecker() {
  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Sightline Open Graph checker', url: `${SITE_URL}/tools/og-checker`,
      applicationCategory: 'DeveloperApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: 'Previews how a link looks on Facebook, LinkedIn, X, WhatsApp and Slack, checks Open Graph and Twitter card tags and the preview image, and suggests fixed tags.',
    },
    {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Sightline OG image generator', url: `${SITE_URL}/tools/og-checker#generate`,
      applicationCategory: 'DesignApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: 'Makes a 1200 x 630 Open Graph image from a title in the browser, changes it in plain English and writes the tags.', image: `${SITE_URL}${SHARE}`, sameAs: [OG_MAKER_SITE, OG_MAKER_REPO],
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="share" eyebrow="Free tool" title="Open Graph checker and image generator." lead="See how your link looks on Facebook, LinkedIn, X or WhatsApp, and get the tags that fix it. No picture yet? Generate one from your title."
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
              <h2>Generate an Open Graph image from a title</h2>
              <p>A small text model reads the title and picks the topic, the feeling and the colour. Code then draws the picture, so the words are always spelled the way you typed them. <a href="#generate">Generate an image</a>.</p>
              <div className="ogm-examples">
                {EXAMPLES.map((e) => (
                  <figure key={e.file}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/assets/og-maker/${e.file}-og-image.webp`} width={1200} height={630} loading="lazy" alt={`Share picture that says: ${e.title}`} />
                    <figcaption>The look: {e.how}</figcaption>
                  </figure>
                ))}
              </div>
              <p>The model picked the right topic for 127 of 160 test titles, so about one in five needs your help: choose the topic yourself and the picture follows. The illustrations are simple drawings, not photos.</p>
              <h2>Questions</h2>
              {FAQ.map((f) => (<div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>))}
              <h2>The model is open</h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ogm-art" src="/assets/og-maker/michelangelo-hand-mouse-pointer.webp" width={900} height={280} loading="lazy" alt="A painted hand, from Michelangelo's Creation of Adam, touches a mouse pointer" />
              <p>It is called Sightline OG. Get the <a href={OG_MAKER_REPO}>code on GitHub</a> and the model on <a href="https://huggingface.co/zubairH123/sightline-og">Hugging Face</a> or <a href="https://www.kaggle.com/models/zubairhussain786/sightline-og">Kaggle</a>. We also <a href={`${OG_MAKER_SITE}og-image-generator-comparison/`}>compared it with Bannerbear, Placid and @vercel/og</a>.</p>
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
