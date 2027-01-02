'use client';
import { useEffect, useState } from 'react';
import { AdKey } from './AdKey';
import { NewLabel, useMarkSeen } from './NewLabel';

export type SideItem = { label: string; href: string; icon: string; badge?: string; external?: boolean; children?: { label: string; href: string; color: string }[] };
export type SideSection = { title: string; items: SideItem[] };

/** '1' when this visitor chose to keep the sidebar open. layout.tsx reads the same key before the first paint. */
const SIDEBAR_KEY = 'sl.sidebarOpen';

/** Inline 24x24 stroke icons (Feather-style paths), so the sidebar needs no icon font or request. */
const ICONS: Record<string, string> = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  features: 'M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z',
  how: 'M4 4h16v12H4zM8 20h8M12 16v4',
  ai: 'M12 3v3M12 18v3M3 12h3M18 12h3M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2M9 9h6v6H9z',
  download: 'M12 3v12M7 11l5 5 5-5M4 20h16',
  tests: 'M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2h9',
  news: 'M4 5h13v14a2 2 0 002 2H6a2 2 0 01-2-2zM17 9h3v10a2 2 0 01-2 2M8 9h5M8 13h5M8 17h3',
  learn: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13',
  help: 'M12 17h.01M9.1 9a3 3 0 115.8 1c-.7 1-1.9 1.5-1.9 3M12 22a10 10 0 100-20 10 10 0 000 20z',
  github: 'M9 19c-4 1.5-4-2-6-2.5m12 5v-3.9a3.4 3.4 0 00-1-2.6c3.1-.4 6.4-1.5 6.4-7a5.400 5.400 0 00-1.500-3.800 5 5 0 00-.1-3.700s-1.200-.4-3.900 1.400a13.400 13.400 0 00-7 0C6.300 1.800 5.100 2.200 5.100 2.200a5 5 0 00-.1 3.700A5.400 5.400 0 003.500 9.700c0 5.500 3.300 6.600 6.400 7a3.400 3.400 0 00-1 2.600v3.900',
  chevron: 'M15 6l-6 6 6 6',
  caret: 'M6 9l6 6 6-6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
};

function Icon({ name }: { name: string }) {
  return (
    <svg className="si" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name] ?? ICONS.home} />
    </svg>
  );
}

/** Left sidebar: closed (icons only) until the visitor opens it, and a slide-over behind a top bar on phones. */
export function Sidebar({ sections }: { sections: SideSection[] }) {
  const [collapsed, setCollapsed] = useState(true);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  useMarkSeen();

  useEffect(() => { setCollapsed(document.body.classList.contains('sb-collapsed')); }, []);
  /** Only the arrow is remembered; opening a group of links widens the sidebar for this page alone. */
  function collapse(to: boolean, remember: boolean) {
    setCollapsed(to);
    document.body.classList.toggle('sb-collapsed', to);
    if (remember) try { localStorage.setItem(SIDEBAR_KEY, to ? '0' : '1'); } catch { /* private browsing */ }
  }
  useEffect(() => {
    document.body.classList.toggle('sb-open', open);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className="sb-bar">
        <button type="button" className="sb-burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Icon name="menu" /></button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <a className="sb-bar-brand" href="/"><img src="/assets/icon.svg" width={28} height={28} alt="" />Sightline</a>
        <a className="btn btn-primary btn-small" href="/app">Audit a website</a>
      </header>
      <div className="sb-scrim" onClick={() => setOpen(false)} />
      <aside className="sidebar" aria-label="Main">
        <div className="sb-head">
          <a className="brand" href="/" aria-label="Sightline home">
            <img src="/assets/icon.svg" width={24} height={24} alt="Sightline logo" aria-hidden="true" />
            <span className="sb-label">Sightline</span>
          </a>
          <AdKey />
          <button type="button" className="sb-toggle" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-pressed={collapsed} onClick={() => collapse(!collapsed, true)}><Icon name="chevron" /></button>
          <button type="button" className="sb-close" aria-label="Close menu" onClick={() => setOpen(false)}><Icon name="close" /></button>
        </div>
        <nav>
          {sections.map((section) => (
            <div key={section.title} className="sb-section">
              <p className="sb-title">{section.title}</p>
              <ul>
                {section.items.map((item) => (
                  <li key={item.label}>
                    {item.children ? (
                      <>
                        <button type="button" className="sb-item" data-tip={item.label} aria-expanded={expanded === item.label}
                          onClick={() => { setExpanded(expanded === item.label ? null : item.label); if (collapsed) collapse(false, false); }}>
                          <Icon name={item.icon} /><span className="sb-label">{item.label}</span>
                          <span className="sb-caret" data-open={expanded === item.label}><Icon name="caret" /></span>
                        </button>
                        {expanded === item.label && (
                          <ul className="sb-sub">
                            {item.children.map((c) => (
                              <li key={c.label}><a href={c.href} onClick={() => setOpen(false)}><i style={{ background: c.color }} />{c.label}</a></li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : (
                      <a className="sb-item" href={item.href} data-tip={item.label} onClick={() => setOpen(false)}
                        {...(item.external ? { target: '_blank', rel: 'noopener' } : {})}>
                        <Icon name={item.icon} /><span className="sb-label">{item.label}</span>
                        {item.badge === 'New' ? <NewLabel href={item.href} className="sb-badge" /> : item.badge ? <span className="sb-badge">{item.badge}</span> : null}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
