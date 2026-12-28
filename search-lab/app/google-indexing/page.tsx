import type { Metadata } from 'next';
import { IndexingTool } from '@/components/IndexingTool';
import { FEEDBACK_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Ask Google to index your website · Sightline',
  description: 'Send your sitemap or pages to Google from your own browser with your own key. The key is never uploaded, and you see every request as it happens.',
  alternates: { canonical: '/google-indexing' },
};

export default function GoogleIndexing() {
  return (
    <main className="stage"><div className="card wide">
      <p className="eyebrow"><a href="/">Search Lab</a></p>
      <h1>Ask Google to index your website</h1>
      <p className="sub">These are real requests to Google, sent from your browser with your own key.</p>
      <IndexingTool />
      <h2>Get your key, once</h2>
      <ol className="how">
        <li>In <a href="https://console.cloud.google.com/apis/library" target="_blank" rel="noopener">Google Cloud</a>, turn on the <strong>Google Search Console API</strong> for sitemaps, or the <strong>Web Search Indexing API</strong> for single pages.</li>
        <li>Under IAM &amp; Admin, create a service account, then add a JSON key and download it.</li>
        <li>In <a href="https://search.google.com/search-console" target="_blank" rel="noopener">Search Console</a>, open Settings, then Users and permissions, and add the service account email as an owner.</li>
      </ol>
      <h2>What to expect</h2>
      <p className="sub left">A request tells Google your pages exist. Google still decides whether to visit and show them, and a new website can take weeks. For one important page, you can also use URL Inspection in Search Console and press Request indexing.</p>
      <p className="fine">Something wrong or missing? <a href={FEEDBACK_URL}>Give feedback</a>.</p>
    </div></main>
  );
}
