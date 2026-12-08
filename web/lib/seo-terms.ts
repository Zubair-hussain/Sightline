/** The 46 SEO topics Sightline tracks, from docs/Sightline-Blogs-structure-SEO-Master.txt. A copy of search-lab/lib/seo-terms.ts: Search Lab deploys on its own, so it cannot import from here. Update both together. */
export type SeoStatus = 'APPLY' | 'CONDITIONAL' | 'DEFENSIVE ONLY' | 'NOT APPLICABLE';
export interface SeoTerm { n: number; term: string; meaning: string; status: SeoStatus; note: string }

export const SEO_TERMS: SeoTerm[] = [
  {
    "n": 1,
    "term": "On-Page SEO",
    "meaning": "Make each page relevant and useful.",
    "status": "APPLY",
    "note": "One intent per URL; use descriptive H1, SEO_TITLE and related headings."
  },
  {
    "n": 2,
    "term": "Off-Page SEO",
    "meaning": "Build reputation outside sightaud.com.",
    "status": "APPLY",
    "note": "Share a useful demonstration with relevant communities; disclose ownership."
  },
  {
    "n": 3,
    "term": "Technical SEO",
    "meaning": "Enable discovery, crawling, rendering and indexing.",
    "status": "APPLY",
    "note": "Verify 200, canonical, robots, sitemap, SSR, HTTPS and CDN crawler access."
  },
  {
    "n": 4,
    "term": "Content SEO",
    "meaning": "Satisfy a real need better than competing pages.",
    "status": "APPLY",
    "note": "Add answer-first steps, real test evidence, tradeoffs and a useful CTA."
  },
  {
    "n": 5,
    "term": "Link Building",
    "meaning": "Earn useful links from relevant websites.",
    "status": "APPLY",
    "note": "Earn citations via reusable test checklists; never buy ranking links."
  },
  {
    "n": 6,
    "term": "Semantic SEO",
    "meaning": "Cover concepts, entities and relationships naturally.",
    "status": "APPLY",
    "note": "Connect concepts using descriptive internal links; avoid keyword repetition."
  },
  {
    "n": 7,
    "term": "Local SEO",
    "meaning": "Attract customers in a real service area.",
    "status": "CONDITIONAL",
    "note": "Separate real Hyderabad/Karachi development service from the online tool; verify eligibility."
  },
  {
    "n": 8,
    "term": "International SEO",
    "meaning": "Reach distinct countries and markets.",
    "status": "CONDITIONAL",
    "note": "Review country report; localize examples and availability only when justified."
  },
  {
    "n": 9,
    "term": "Multilingual SEO",
    "meaning": "Serve readers in their own language.",
    "status": "CONDITIONAL",
    "note": "Publish reviewed, complete translations only, each as its own post (the en/ur/es/hi/ru/de language markers belong to the portfolio's blog parser, which Sightline does not have yet). Reciprocal hreflang needs that parser first."
  },
  {
    "n": 10,
    "term": "Enterprise SEO",
    "meaning": "Manage search quality at scale.",
    "status": "APPLY",
    "note": "Central metadata registry, CI checks and ownership; no uncontrolled route generation."
  },
  {
    "n": 11,
    "term": "E-commerce SEO",
    "meaning": "Help shoppers discover and evaluate products.",
    "status": "NOT APPLICABLE",
    "note": "No retail product catalog; do not create Product/Offer markup for nonexistent listings."
  },
  {
    "n": 12,
    "term": "B2B SEO",
    "meaning": "Generate qualified users and leads.",
    "status": "APPLY",
    "note": "Developer and agency preflight workflows; use a relevant consultation CTA with genuine proof."
  },
  {
    "n": 13,
    "term": "Affiliate SEO",
    "meaning": "Recommend tools with transparent monetization.",
    "status": "CONDITIONAL",
    "note": "Disclose any genuine affiliate relationships; none assumed."
  },
  {
    "n": 14,
    "term": "Mobile SEO",
    "meaning": "Make content usable on phones.",
    "status": "APPLY",
    "note": "Test mobile forms, readable articles, touch targets and equivalent content."
  },
  {
    "n": 15,
    "term": "Voice SEO",
    "meaning": "Answer conversational questions directly.",
    "status": "APPLY",
    "note": "Answer real conversational questions in concise paragraphs."
  },
  {
    "n": 16,
    "term": "Image SEO",
    "meaning": "Make original visuals accessible and discoverable.",
    "status": "APPLY",
    "note": "Add actual screenshots or original diagrams; descriptive alt, responsive dimensions, 1200px cover where suitable."
  },
  {
    "n": 17,
    "term": "News SEO",
    "meaning": "Publish timely, verifiable updates.",
    "status": "CONDITIONAL",
    "note": "Use news format only for verified, dated changes; evergreen guides use Article."
  },
  {
    "n": 18,
    "term": "Featured Snippet SEO",
    "meaning": "Make answers easy to extract.",
    "status": "APPLY",
    "note": "Put direct answer near relevant question; add steps where helpful."
  },
  {
    "n": 19,
    "term": "Zero-Click SEO",
    "meaning": "Create value even when the answer shows in results.",
    "status": "APPLY",
    "note": "Offer a working tool/checklist beyond the short answer; measure conversions."
  },
  {
    "n": 20,
    "term": "White-hat SEO",
    "meaning": "Sustainable, policy-aligned optimization.",
    "status": "APPLY",
    "note": "Publish reliable content and maintain accessibility; follow search policies."
  },
  {
    "n": 21,
    "term": "Gray-hat SEO",
    "meaning": "Risky tactics near policy boundaries.",
    "status": "DEFENSIVE ONLY",
    "note": "Reject dubious link exchanges and loopholes; review against spam policies."
  },
  {
    "n": 22,
    "term": "Black-hat SEO",
    "meaning": "Manipulation that violates search policies.",
    "status": "DEFENSIVE ONLY",
    "note": "No cloaking, hidden keyword text, link schemes or scaled low-value content."
  },
  {
    "n": 23,
    "term": "Negative SEO",
    "meaning": "Attempts to damage another site's visibility.",
    "status": "DEFENSIVE ONLY",
    "note": "Monitor security, manual actions and suspicious changes; do not attack competitors."
  },
  {
    "n": 24,
    "term": "Parasite SEO",
    "meaning": "Using another site's authority for visibility.",
    "status": "DEFENSIVE ONLY",
    "note": "Only independent, relevant community contributions; no reputation abuse."
  },
  {
    "n": 25,
    "term": "Programmatic SEO",
    "meaning": "Generate useful pages from structured data.",
    "status": "CONDITIONAL",
    "note": "Generate only distinct useful pages with verified functionality and editorial gate."
  },
  {
    "n": 26,
    "term": "Brand SEO",
    "meaning": "Improve visibility and accuracy for \"Sightline\" searches.",
    "status": "APPLY",
    "note": "Keep product name, domain, author and software documentation consistent."
  },
  {
    "n": 27,
    "term": "Branch SEO",
    "meaning": "Optimize genuine physical business locations.",
    "status": "NOT APPLICABLE",
    "note": "No verified physical branches; do not manufacture location pages."
  },
  {
    "n": 28,
    "term": "eBay SEO",
    "meaning": "Improve marketplace listing discovery.",
    "status": "NOT APPLICABLE",
    "note": "No eBay catalog; omit marketplace listings."
  },
  {
    "n": 29,
    "term": "Amazon SEO",
    "meaning": "Improve product discoverability.",
    "status": "NOT APPLICABLE",
    "note": "No Amazon catalog; omit marketplace listings."
  },
  {
    "n": 30,
    "term": "YouTube SEO",
    "meaning": "Help viewers find and watch videos.",
    "status": "APPLY",
    "note": "Publish a real pre-launch audit demonstration with chapters and captions."
  },
  {
    "n": 31,
    "term": "Etsy SEO",
    "meaning": "Match product searches on Etsy.",
    "status": "NOT APPLICABLE",
    "note": "No Etsy store; omit marketplace listings."
  },
  {
    "n": 32,
    "term": "Pinterest SEO",
    "meaning": "Optimize visual discovery.",
    "status": "CONDITIONAL",
    "note": "Publish an original website launch checklist pin if relevant; measure outbound clicks."
  },
  {
    "n": 33,
    "term": "Quora SEO",
    "meaning": "Earn discovery through helpful answers.",
    "status": "CONDITIONAL",
    "note": "Answer a genuine question in full; link only if useful and permitted."
  },
  {
    "n": 34,
    "term": "Shopify SEO",
    "meaning": "Optimize storefronts and catalogs.",
    "status": "CONDITIONAL",
    "note": "Potential Shopify audit guide only after testing a permitted store."
  },
  {
    "n": 35,
    "term": "Reddit SEO",
    "meaning": "Reach topic communities and search-visible discussions.",
    "status": "APPLY",
    "note": "Post technical or creator lessons in relevant subreddits where allowed; no link dumping."
  },
  {
    "n": 36,
    "term": "WordPress SEO",
    "meaning": "Optimize CMS publishing.",
    "status": "CONDITIONAL",
    "note": "Potential WordPress metadata audit guide only after testing a permitted site."
  },
  {
    "n": 37,
    "term": "App Store SEO / ASO",
    "meaning": "Improve discovery in app marketplaces.",
    "status": "CONDITIONAL",
    "note": "Only optimize actual app store listings if available; website is not an app listing."
  },
  {
    "n": 38,
    "term": "LinkedIn SEO",
    "meaning": "Improve professional discoverability.",
    "status": "APPLY",
    "note": "Publish an evidence-led LinkedIn post with a useful takeaway and relevant link."
  },
  {
    "n": 39,
    "term": "Google Maps SEO",
    "meaning": "Improve eligible local business visibility.",
    "status": "NOT APPLICABLE",
    "note": "Online-only tool; no Business Profile unless independently eligible."
  },
  {
    "n": 40,
    "term": "AEO (Answer Engine Optimization)",
    "meaning": "Make answers easy to reuse.",
    "status": "APPLY",
    "note": "Direct answers, stable URLs, clear definitions and relevant structured HTML."
  },
  {
    "n": 41,
    "term": "GEO (Generative Engine Optimization)",
    "meaning": "Be discoverable in AI search.",
    "status": "APPLY",
    "note": "Add attributable original evidence, facts, limitations and citations."
  },
  {
    "n": 42,
    "term": "LLM SEO",
    "meaning": "Help models understand Sightline accurately.",
    "status": "APPLY",
    "note": "Consistent entities, accessible text and explicit evidence; llms.txt optional."
  },
  {
    "n": 43,
    "term": "Google AI Overview SEO",
    "meaning": "Support eligibility for Google's AI features.",
    "status": "APPLY",
    "note": "Meet normal indexing and snippet eligibility; no special AI schema."
  },
  {
    "n": 44,
    "term": "ChatGPT SEO",
    "meaning": "Improve eligibility in ChatGPT search.",
    "status": "CONDITIONAL",
    "note": "Review official search crawler policy and WAF logs; separate search from training consent."
  },
  {
    "n": 45,
    "term": "Perplexity SEO",
    "meaning": "Improve discovery in Perplexity answers.",
    "status": "CONDITIONAL",
    "note": "Review current Perplexity crawler docs and WAF policy; track attributable referrals."
  },
  {
    "n": 46,
    "term": "Google Discover SEO",
    "meaning": "Improve readiness for interest-based discovery.",
    "status": "APPLY",
    "note": "Truthful non-clickbait title, meaningful 1200px cover and max-image-preview:large if desired; no guarantee."
  }
];
