import { notFound } from 'next/navigation';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { pageMeta } from '@/lib/meta';
import { LANGUAGES, TOPICS } from '@engine/details';

type Params = { language: string };

export const dynamicParams = false;
export const generateStaticParams = (): Params[] => LANGUAGES.map((l) => ({ language: l.slug }));

const find = (slug: string) => LANGUAGES.find((l) => l.slug === slug);

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const language = find((await params).language);
  if (!language) return { title: 'Not found', robots: { index: false } };
  return pageMeta({
    title: `Website audits from ${language.name} · Sightline`,
    description: `Run Sightline SEO, link, security and secret audits from ${language.name}: ${TOPICS.length} tasks with code you can copy.`,
    path: `/package/details/${language.slug}`,
  });
}

export default async function LanguagePage({ params }: { params: Promise<Params> }) {
  const language = find((await params).language);
  if (!language) notFound();
  const groups = [...new Set(TOPICS.map((t) => t.group))];
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="terminal" eyebrow="Details" title={`Sightline from ${language.name}.`} lead={language.needs}
          crumbs={[{ label: 'Package', href: '/package' }, { label: 'Details', href: '/package/details' }, { label: language.name, href: `/package/details/${language.slug}` }]} />
        <section className="tile tile-parchment page-body">
          <div className="inner narrow content-card">
            <div className="prose">
              {groups.map((group) => (
                <div key={group}>
                  <h2>{group}</h2>
                  <ul>{TOPICS.filter((t) => t.group === group).map((t) => <li key={t.slug}><a href={`/package/details/${language.slug}/${t.slug}`}>{t.title}</a>: {t.summary}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter base="" />
    </>
  );
}
