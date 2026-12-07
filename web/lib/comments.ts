/**
 * Fictional community scenarios from sightaud_20_demo_comments.xlsx. The names and comments are invented
 * illustrations of the questions people ask; they are NOT customer reviews, and the site says so wherever
 * they are shown.
 */
export interface DemoComment { id: number; name: string; topic: string; tone: 'Positive' | 'Critical'; text: string }

export const DEMO_COMMENTS: DemoComment[] = [
  {
    "id": 1,
    "name": "Daniel Brooks",
    "topic": "Google indexing",
    "tone": "Positive",
    "text": "Imagine waiting three weeks for Google to index a site and finding one leftover noindex tag. Checking the rendered HTML before deployment would have saved a lot of head scratching."
  },
  {
    "id": 2,
    "name": "Sarah Mitchell",
    "topic": "Semrush Site Audit",
    "tone": "Positive",
    "text": "For a small portfolio, a free technical SEO audit can be a better fit than a full Semrush subscription. All I need for this job is a list of issues and what to fix first."
  },
  {
    "id": 3,
    "name": "Ahmed Khan",
    "topic": "Broken links",
    "tone": "Positive",
    "text": "A portfolio can look perfectly fine and still have broken internal links. Crawl the site, fix the 404s and update any old URLs before handing it over."
  },
  {
    "id": 4,
    "name": "Lucas Bennett",
    "topic": "Recurring audits",
    "tone": "Critical",
    "text": "Manual scans are fine for a small site, but I'd want scheduled audits and change alerts before using this for a client with hundreds of pages."
  },
  {
    "id": 5,
    "name": "Emily Carter",
    "topic": "Core Web Vitals",
    "tone": "Positive",
    "text": "Mobile LCP is the one I'd check first. If the hero image is the bottleneck, resize it, use WebP or AVIF and avoid lazy-loading the LCP image."
  },
  {
    "id": 6,
    "name": "Hassan Raza",
    "topic": "Cloudflare security",
    "tone": "Positive",
    "text": "HTTPS alone isn't a security audit. Check HSTS, CSP and the other response headers as well. Cloudflare doesn't magically fix every configuration issue."
  },
  {
    "id": 7,
    "name": "Michael Torres",
    "topic": "Ahrefs comparison",
    "tone": "Positive",
    "text": "Not everyone needs the whole Ahrefs or Semrush toolkit. If you're just checking technical SEO on your own site, a free audit sounds like a sensible starting point. Damn, free is a good price."
  },
  {
    "id": 8,
    "name": "Olivia Parker",
    "topic": "On-page SEO",
    "tone": "Positive",
    "text": "Duplicate titles across product pages? Give each indexable page a unique title that matches its actual content, then check the meta descriptions too."
  },
  {
    "id": 9,
    "name": "Arjun Mehta",
    "topic": "CI/CD and CLI",
    "tone": "Positive",
    "text": "The CLI is what interests me. Imagine running a lightweight SEO audit in GitHub Actions before every production release. Catch broken links before a client does."
  },
  {
    "id": 10,
    "name": "James Wilson",
    "topic": "Next.js performance",
    "tone": "Positive",
    "text": "Classic Next.js problem: optimising React components when a third-party analytics script is actually blocking the main thread. Check the waterfall before rewriting everything."
  },
  {
    "id": 11,
    "name": "Sofia Martinez",
    "topic": "Audit reports",
    "tone": "Critical",
    "text": "A long list of errors isn't enough. I'd need severity, affected URLs and clear remediation steps, preferably in a report I can share with a client."
  },
  {
    "id": 12,
    "name": "Ryan Cooper",
    "topic": "Canonical URLs",
    "tone": "Positive",
    "text": "If Google keeps picking the wrong URL, check canonicals, redirects and sitemap entries together. A canonical tag alone won't fix inconsistent signals."
  },
  {
    "id": 13,
    "name": "Fatima Ali",
    "topic": "Free website audit",
    "tone": "Positive",
    "text": "Before spending on Google Ads, check whether the landing page is even indexable and mobile friendly. Free website audits are a useful first pass, especially on a tight budget."
  },
  {
    "id": 14,
    "name": "Ethan Walker",
    "topic": "JavaScript rendering",
    "tone": "Critical",
    "text": "I'd be careful with JavaScript-heavy sites. Does the audit inspect rendered HTML or just the raw response? Missing client-rendered links could make the report misleading."
  },
  {
    "id": 15,
    "name": "Noah Williams",
    "topic": "Unused JavaScript",
    "tone": "Positive",
    "text": "If a Lighthouse report points to unused JS, inspect the bundle and split out heavy features that aren't needed on the initial page. Don't just chase a perfect score."
  },
  {
    "id": 16,
    "name": "Isabella Rossi",
    "topic": "DNS and email",
    "tone": "Positive",
    "text": "New domain checklist: HTTPS, redirects, SPF, DKIM and DMARC. Email authentication isn't a ranking shortcut, but it's definitely worth getting right before outreach."
  },
  {
    "id": 17,
    "name": "Omar Farooq",
    "topic": "Free and open source",
    "tone": "Positive",
    "text": "A free, open-source website audit is a nice idea. Damn, if it covers the basics without a subscription, that could make life easier for indie developers."
  },
  {
    "id": 18,
    "name": "Alex Morgan",
    "topic": "Design engineering",
    "tone": "Positive",
    "text": "From a design-engineering perspective, a polished interface means very little if keyboard navigation, mobile layouts and loading performance are broken. Test the experience, not just the screenshot."
  },
  {
    "id": 19,
    "name": "Chloe Anderson",
    "topic": "Competitor comparisons",
    "tone": "Critical",
    "text": "I wouldn't call anything better than Semrush Site Audit or Ahrefs without testing the same URLs side by side. Crawl depth, false positives and actionable fixes matter more than marketing."
  },
  {
    "id": 20,
    "name": "David Chen",
    "topic": "MCP integration",
    "tone": "Positive",
    "text": "MCP support could make technical SEO part of the coding workflow. Let the assistant inspect a report, suggest a fix, then rerun the audit to see whether it actually worked."
  }
];
