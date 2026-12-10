import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { SitemapTool } from '@/components/SitemapTool';
import { SITE_URL } from '@/lib/content';

export const metadata: Metadata = {
  ...pageMeta({ title: "Free sitemap.xml generator for any domain · Sightline", description: "Enter a domain and get its URL map, a ready sitemap.xml, platform detection and setup steps for WordPress, Shopify or Next.js. Free, no sign-up.", path: "/tools/sitemap-generator" }),
  keywords: ['free sitemap generator', 'sitemap.xml generator', 'create sitemap for website', 'website URL structure', 'detect WordPress', 'what is my website built with', 'submit sitemap to Google'],
};
export const dynamic = 'force-static';

export default function SitemapGenerator() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Sightline sitemap generator',
    url: `${SITE_URL}/tools/sitemap-generator`,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: 'Builds a sitemap.xml from a domain, detects the platform it runs on and explains how to publish it.',
  };
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="sitemap" eyebrow="Free tool" title="Sitemap generator." lead="Type your domain. Sightline finds your pages, maps the structure, builds the sitemap.xml and tells you how to publish it on whatever your site runs on." crumbs={[{ label: 'Tools', href: '/#tools' }, { label: 'Sitemap generator', href: '/tools/sitemap-generator' }]} />
        <section className="tile tile-parchment page-body">
          <div className="inner narrow content-card">
            <SitemapTool />
            <div className="prose smt-notes">
              <h2>What you get</h2>
              <ul>
                <li><strong>The platform.</strong> WordPress, Shopify, Wix, Squarespace, Webflow, Ghost, Drupal, Joomla, Magento, Next.js, Nuxt, Gatsby, Astro, Angular and single-page apps are recognised from the page itself.</li>
                <li><strong>How it behaves.</strong> Whether content is in the HTML or drawn by JavaScript, whether robots.txt points to a sitemap, and which pages are noindex or broken.</li>
                <li><strong>A sitemap.xml.</strong> Only pages that return 200, are not noindex and sit on your own domain.</li>
                <li><strong>Setup for your stack.</strong> The exact steps, with code where it applies, and a prompt you can paste into an AI assistant.</li>
              </ul>
              <p>New to sitemaps? Read <a href="/guides/sitemap-xml">how to create a sitemap.xml</a>. Want a full check of titles, links, speed and Open Graph tags? <a href="/app">Run an audit</a>.</p>
            </div>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter />
    </>
  );
}
