import type { ReactNode } from 'react';
import { HeroArt } from './Engraving';
import { SITE_URL } from '@/lib/content';
import { jsonLdHtml } from '@/lib/json-ld';

export interface Crumb { label: string; href: string }

/**
 * The header every inner page shares: breadcrumb, icon, label, title, one-line summary and optional actions.
 * It also writes BreadcrumbList structured data, unless the page already has its own (schema={false}).
 */
export function PageHero({ eyebrow, title, lead, icon, crumbs = [], meta, children, schema = true }: {
  eyebrow?: string; title: string; lead?: ReactNode; icon?: string; crumbs?: Crumb[]; meta?: ReactNode; children?: ReactNode; schema?: boolean;
}) {
  const trail = [{ label: 'Home', href: '/' }, ...crumbs];
  const ld = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: `${SITE_URL}${c.href === '/' ? '/' : c.href}` })),
  };
  return (
    <section className="page-hero">
      <span className="ph-corner tl" aria-hidden="true" /><span className="ph-corner br" aria-hidden="true" />
      <div className="ph-grid">
      <div className="ph-inner">
        {crumbs.length > 0 && (
          <nav className="ph-crumbs" aria-label="Breadcrumb">
            <ol>
              {trail.map((c, i) => (
                <li key={c.href}>{i < trail.length - 1 ? <a href={c.href}>{c.label}</a> : <span aria-current="page">{c.label}</span>}</li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <p className="ph-eyebrow"><span>01 //</span> {eyebrow}</p>}
        <h1 className="ph-title">{title}</h1>
        {lead && <p className="ph-lead">{lead}</p>}
        {meta && <p className="ph-meta">{meta}</p>}
        {children && <div className="ph-actions">{children}</div>}
      </div>
      <HeroArt icon={icon} />
      </div>
      {schema && crumbs.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(ld) }} />}
    </section>
  );
}
