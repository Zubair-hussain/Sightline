import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { pageMeta } from '@/lib/meta';
import { LANGUAGES, TOPICS } from '@engine/details';

export const metadata = pageMeta({
  title: 'Use Sightline from your language · Details',
  description: 'Working code for running Sightline website audits from TypeScript, Python, Java, C#, Go, Rust, PHP, Ruby and more.',
  path: '/package/details',
});

export default function DetailsHub() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="terminal" eyebrow="Details" title="Use it from your language."
          lead={`Sightline runs on Node.js and audits any website, whatever it is built with. Pick your language: ${TOPICS.length} tasks each.`}
          crumbs={[{ label: 'Package', href: '/package' }, { label: 'Details', href: '/package/details' }]} />
        <section className="tile tile-parchment page-body">
          <div className="inner narrow content-card">
            <div className="prose">
              <h2>Languages</h2>
              <ul>{LANGUAGES.map((l) => <li key={l.slug}><a href={`/package/details/${l.slug}`}>{l.name}</a>: {l.needs}</li>)}</ul>
              <h2>Without npm</h2>
              <p><a href="/#download">Download the desktop app</a> or <a href="/app">use the web app</a>. Neither needs npm or Node.js.</p>
              <h2>In the terminal</h2>
              <p><code>npx @zubair-hussain/sightline details python</code> prints the same pages.</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter base="" />
    </>
  );
}
