/** Results of the free tools, as the app shows them. The engine returns the same shapes with a little more in them. */
declare namespace SL {
  type ToolAnswer<T> = { ok: true; result: T } | { ok: false; error: string };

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

  interface BotView {
    name: string;
    kind: 'search' | 'ai' | 'share';
    /** What robots.txt says, with the rule and its line when one decides it. */
    allowed: boolean;
    rule?: string;
    line?: number;
    /** HTTP status this bot got for the page; 0 when it got no answer. */
    status: number;
    noindex: boolean;
    /** The title in the HTML this bot got. */
    title: string;
  }

  /** One address that bots read, such as the canonical link, and what is wrong with it. */
  interface BotAddress { where: string; value: string; status: Status; note: string }

  /** Localhost checker: the page as it will look and be read once it is published. */
  interface LocalCheck extends LinkPreview {
    /** Public address of the site: given by the user, or read from the page. */
    site: string | null;
    picture: { address: string; from: 'localhost' | 'internet'; width: number; height: number; bytes: number } | null;
    bots: BotView[];
    addresses: BotAddress[];
    robots: string | null;
  }

  interface LocalServer { url: string; title: string }

  interface BotView {
    name: string;
    kind: 'search' | 'ai' | 'share';
    /** What robots.txt says, with the rule and its line when one decides it. */
    allowed: boolean;
    rule?: string;
    line?: number;
    /** HTTP status this bot got for the page; 0 when it got no answer. */
    status: number;
    noindex: boolean;
    /** The title in the HTML this bot got. */
    title: string;
  }

  /** One address that bots read, such as the canonical link, and what is wrong with it. */
  interface BotAddress { where: string; value: string; status: Status; note: string }

  /** Localhost checker: the page as it will look and be read once it is published. */
  interface LocalCheck extends LinkPreview {
    /** Public address of the site: given by the user, or read from the page. */
    site: string | null;
    picture: { address: string; from: 'localhost' | 'internet'; width: number; height: number; bytes: number } | null;
    bots: BotView[];
    addresses: BotAddress[];
    robots: string | null;
  }

  interface LocalServer { url: string; title: string }
}
