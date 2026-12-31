import { notFound } from 'next/navigation';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { CopyCode } from '@/components/CopyCode';
import { pageMeta } from '@/lib/meta';
import { LANGUAGES, TOPICS, detailsPage } from '@engine/details';

type Params = { language: string; topic: string };

export const dynamicParams = false;
export const generateStaticParams = (): Params[] => LANGUAGES.flatMap((l) => TOPICS.map((t) => ({ language: l.slug, topic: t.slug })));

function find({ language, topic }: Params) {
  const l = LANGUAGES.find((x) => x.slug === language);
  const t = TOPICS.find((x) => x.slug === topic);
  return l && t ? detailsPage(l, t) : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const page = find(await params);
  if (!page) return { title: 'Not found', robots: { index: false } };
  // These pages are variations on one tool: readable and linked, but left out of search so they do not compete as thin pages.
  return {
    ...pageMeta({ title: `${page.title} · Sightline`, description: page.topic.summary, path: `/package/details/${page.language.slug}/${page.topic.slug}` }),
    robots: { index: false, follow: true },
  };
}

export default async function TopicPage({ params }: { params: Promise<Params> }) {
  const page = find(await params);
  if (!page) notFound();
  const { language, topic, code } = page;
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="terminal" eyebrow={topic.group} title={page.title} lead={topic.summary}
          crumbs={[{ label: 'Details', href: '/package/details' }, { label: language.name, href: `/package/details/${language.slug}` }, { label: topic.title, href: `/package/details/${language.slug}/${topic.slug}` }]} />
        <section className="tile tile-parchment page-body">
          <div className="inner narrow content-card">
            <div className="prose">
              <h2>You need</h2>
              <ul>
                {topic.shape !== 'http' && <li>Node.js 20 or newer</li>}
                <li>{language.needs}</li>
              </ul>
              <h2><code>{language.file}</code></h2>
              <CopyCode code={code} label={`${language.name} code`} />
              <p>Run it with <code>{language.start}</code></p>
              {topic.note && <p>{topic.note}</p>}
              {!page.checked && <p>This example has not been run or syntax-checked automatically. If it fails, please open an issue.</p>}
              <h2>The same task in another language</h2>
              <p>{LANGUAGES.filter((l) => l.slug !== language.slug).map((l) => <span key={l.slug}><a href={`/package/details/${l.slug}/${topic.slug}`}>{l.name}</a> </span>)}</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter base="" />
    </>
  );
}
