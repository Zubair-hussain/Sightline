/** Results of the free tools, as the app shows them. The engine returns the same shapes with a little more in them. */
declare namespace SL {
  type ToolAnswer<T> = { ok: true; result: T } | { ok: false; error: string };

  type PaintRequest = import('../src/og/paint').PaintRequest;

  interface LinkPreview {
    url: string;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    domain: string;
    card: string;
    tags: { name: string; value: string }[];
    checks: Check[];
    score: number;
    snippet: string;
    stack: { platform: { name: string }; theme?: { name: string; version?: string }; builtWith: string[] };
  }

  interface SiteTree { path: string; count: number; children: SiteTree[] }

  interface SiteMap {
    origin: string;
    platform: { name: string };
    behaviours: { id: string; status: 'pass' | 'warn' | 'fail' | 'info'; text: string }[];
    discovered: number;
    tree: SiteTree[];
    sitemap: { xml: string; skipped: { url: string; reason: string }[] };
    setup: { title: string; steps: string[]; code?: { text: string } };
    prompt: string;
  }
}
