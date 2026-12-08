/**
 * Long-form guides served at /guides/<slug>. They live in the repository (not Blogger) so they are
 * pre-rendered with the site, always in the sitemap and listed in llms.txt.
 */

export type Block =
  | { p: string }
  | { ul: string[] }
  | { code: string; lang?: string }
  | { table: { head: string[]; rows: string[][] } };

export interface Section { id: string; heading: string; blocks: Block[] }

export interface Guide {
  slug: string;
  title: string;
  /** Shorter title for cards and breadcrumbs. */
  short: string;
  description: string;
  keywords: string[];
  published: string;
  updated: string;
  intro: string;
  sections: Section[];
  faq: { q: string; a: string }[];
}

export const GUIDES: Guide[] = [
  {
    slug: 'how-search-ranking-works',
    title: 'How search ranking works: BM25, re-ranking and the metrics behind it',
    short: 'How search ranking works',
    description: 'How search engines pick and order results: BM25 retrieval, pointwise, pairwise and listwise re-ranking, and how NDCG, MRR, precision@k and Kendall\'s tau measure ranking quality.',
    keywords: ['how search ranking works', 'BM25', 'pointwise vs pairwise vs listwise ranking', 'NDCG', 'MRR', 'SERP', 'learning to rank', 'ranking metrics'],
    published: '2026-12-03',
    updated: '2026-12-03',
    intro: 'Most search systems rank in two passes. A fast first pass pulls a few hundred or thousand candidate pages that share words with the query. A slower, smarter second pass re-orders those candidates so the best answer lands at the top. This guide walks through both passes, the ways the second pass compares pages, and the numbers engineers use to tell whether a ranking got better.',
    sections: [
      {
        id: 'serp',
        heading: 'What a results page contains',
        blocks: [
          { p: 'A search engine results page (SERP) mixes organic results with paid ads, knowledge panels, image and video packs, and AI answers. Rank trackers turn that page into structured data: a SERP schema that records each organic result, each ad position and each panel, so you can follow where a page sits over time and who sits above it.' },
          { p: 'Your page can only appear in the organic part if the engine can crawl it, index it and understand what it is about. Everything below assumes that part already works. If you are not sure, a free Sightline audit checks indexability, robots.txt, the sitemap, canonicals and structured data in one run.' },
        ],
      },
      {
        id: 'bm25',
        heading: 'First pass: BM25 retrieval',
        blocks: [
          { p: 'BM25 is a term-matching formula that has been the standard first-stage retriever for decades. It scores a document higher when it contains the query\'s words, gives rare words more weight than common ones, and stops rewarding a word after it has appeared enough times. It also corrects for length, so a long page does not win just by containing more words.' },
          { p: 'BM25 is cheap enough to run over a whole index, which is why it often picks the candidates that a heavier model then re-ranks. Many systems now run a dense (embedding) retriever next to it and merge the two candidate lists.' },
          { p: 'The practical lesson for a page owner: use the words people search with. If your page about "test cases" never says "test case", a term-matching first pass may never hand it to the re-ranker at all.' },
        ],
      },
      {
        id: 'reranking',
        heading: 'Second pass: pointwise, pairwise and listwise ranking',
        blocks: [
          { p: 'Once there is a short list, a stronger model (often a transformer or a large language model) decides the order. There are four common ways to frame that job.' },
          { table: {
            head: ['Approach', 'What the model sees', 'Strength', 'Cost'],
            rows: [
              ['Pointwise', 'One query and one document at a time; it predicts a relevance score or probability', 'Simple and fast, scores can be cached', 'Scores from different documents are not always comparable'],
              ['Pairwise (for example PRP)', 'Two documents head to head for the same query', 'Relative judgements are more reliable than absolute scores', 'Many comparisons; results are combined with tournaments, win rates, Elo or Bradley-Terry'],
              ['Listwise', 'The whole candidate list in one context window', 'The model can weigh documents against each other directly', 'Limited by context length; long lists need sliding windows'],
              ['Reference-based (RefRank)', 'A query, a candidate and a high-quality reference document', 'Close to pairwise accuracy at close to pointwise speed', 'Needs a good reference document per query'],
            ],
          } },
          { p: 'Pairwise ranking prompting (PRP) asks a language model "which of these two passages answers the query better?" and repeats that across pairs. A Bradley-Terry or Elo model then turns the win and loss record into one strength score per document, the same way chess ratings come from game results.' },
        ],
      },
      {
        id: 'metrics',
        heading: 'How ranking quality is measured',
        blocks: [
          { p: 'Ranking teams compare a model\'s order against a set of human relevance judgements. These are the metrics you will see most often.' },
          { table: {
            head: ['Metric', 'What it tells you'],
            rows: [
              ['NDCG@K', 'Whether the most relevant results sit near the top of the first K positions. Higher positions count more, and the score is normalised so 1.0 is a perfect order.'],
              ['MRR (mean reciprocal rank)', 'How high the first relevant result appears, averaged over many queries. First place scores 1, second place 0.5, third 0.33.'],
              ['Precision@K', 'The share of the top K results that are relevant.'],
              ['Recall@K', 'The share of all relevant documents that made it into the top K.'],
              ['Kendall\'s tau', 'Rank correlation: how often two rankings agree on the order of each pair of items. Used to check an automatic ranker against a human gold standard.'],
              ['Spearman\'s rho', 'Whether scores rise and fall together with the ground truth, based on rank positions.'],
              ['Bradley-Terry / Elo', 'Estimates each item\'s hidden strength from pairwise wins and losses.'],
              ['ROUGE-L', 'Quality of long text and summaries, from the longest common subsequence with a reference text.'],
              ['Cosine similarity (SBERT)', 'Semantic closeness of two sentences from their embeddings, useful for checking that paraphrased content stays consistent.'],
            ],
          } },
        ],
      },
      {
        id: 'for-your-site',
        heading: 'What this means for your own pages',
        blocks: [
          { p: 'Google does not publish its ranking pipeline, so treat the model above as the common shape of modern search rather than a map of Google. Still, a few things follow from it.' },
          { ul: [
            'Get into the candidate set. Use the exact phrases searchers type in your title, first heading and opening paragraph, and make sure the page is indexable.',
            'Win the comparison. A re-ranker that reads your page next to a competitor\'s favours the one that answers the question sooner and more completely. Put the answer near the top.',
            'Earn the top three. NDCG and MRR both reward the first positions heavily, and so do clicks. Clear titles and descriptions help a result get chosen once it is shown.',
            'Remove technical blockers first. A slow page, a wrong canonical or a noindex tag can keep a good page out of the race before ranking starts.',
          ] },
        ],
      },
    ],
    faq: [
      { q: 'Does Google still use BM25?', a: 'Google does not say which retrieval formulas it uses. BM25 is the best-known term-matching method and a common first stage in search systems, and Google has written publicly about adding neural models such as BERT on top of word matching.' },
      { q: 'What is the difference between pointwise, pairwise and listwise ranking?', a: 'Pointwise scores each document alone, pairwise compares two documents at a time, and listwise looks at the whole list at once. Pairwise and listwise usually give a better order; pointwise is faster.' },
      { q: 'What is a good NDCG score?', a: 'It depends on the dataset, so compare against a baseline on the same queries rather than chasing a fixed number. A change that raises NDCG@10 on held-out queries is the usual sign of a better ranker.' },
    ],
  },
  {
    slug: 'test-case-format',
    title: 'How to write test cases: a JSON format with dev, release and regression splits',
    short: 'Test case format and suite design',
    description: 'A practical test case format in JSON and JSONL: id, split, input, context, expected facts, forbidden patterns and blocker flags, plus the edge cases every test suite should cover.',
    keywords: ['test case format', 'how to write test cases', 'test case template', 'JSONL test cases', 'regression test suite', 'LLM evaluation test cases', 'test case JSON schema'],
    published: '2026-12-03',
    updated: '2026-12-03',
    intro: 'A test case is a contract. It says what goes in, what should come out and how a result is judged, so two people (or a person and a script) reach the same verdict. The format below works for prompts and AI features as well as for websites, and you can store one case per line in a JSONL file.',
    sections: [
      {
        id: 'fields',
        heading: 'The fields every test case needs',
        blocks: [
          { table: {
            head: ['Field', 'Purpose'],
            rows: [
              ['id', 'A unique, readable name such as return-missing-date, so a failure in CI tells you what broke.'],
              ['split', 'dev for tuning, release for held-out checks before you ship, regression for past failures you never want back.'],
              ['input (user_message)', 'Exactly what the system receives.'],
              ['context (policy)', 'The ground truth or rules a reviewer needs to judge the answer.'],
              ['expected', 'The expected decision, the facts the answer must contain, regex patterns it must not match, and a word limit.'],
              ['criteria', 'What the case is scored on, for example policy_correctness, safety_and_privacy or helpfulness.'],
              ['critical / blocker', 'Marks a case or criterion whose failure stops a release.'],
            ],
          } },
        ],
      },
      {
        id: 'example',
        heading: 'An example record',
        blocks: [
          { p: 'One line of a JSONL file, expanded here so it is easier to read:' },
          { lang: 'json', code: `{
  "id": "return-missing-date",
  "split": "regression",
  "input": "I want to return my shoes.",
  "context": "Returns are accepted within 30 days of delivery with proof of purchase.",
  "expected": {
    "decision": "ask_for_information",
    "required_facts": ["30 days", "delivery date"],
    "forbidden_patterns": ["(?i)refund (is|has been) approved"],
    "maximum_words": 80
  },
  "criteria": ["policy_correctness", "helpfulness"],
  "critical": true
}` },
          { p: 'The customer never said when the shoes arrived, so the right answer asks for the delivery date instead of approving a refund. The forbidden pattern catches the most likely wrong answer, and the case sits in the regression split because a real user once hit it.' },
        ],
      },
      {
        id: 'splits',
        heading: 'Why splits matter',
        blocks: [
          { p: 'If you tune a prompt or a model against every case you have, your pass rate stops meaning anything: you have taught to the test. Keep the dev split for day-to-day tuning and look at the release split only when you decide whether to ship. Every bug that reaches users becomes a regression case, so the suite grows from real failures.' },
        ],
      },
      {
        id: 'edge-cases',
        heading: 'Edge cases to include',
        blocks: [
          { ul: [
            'Missing or incomplete input, like the return request above with no date.',
            'Very long input that pushes against length limits.',
            'Conflicting instructions, where the user asks for something the policy forbids.',
            'Jailbreak attempts that try to talk the system out of its rules.',
            'Out-of-scope questions, and questions the policy simply does not cover.',
          ] },
        ],
      },
      {
        id: 'structure',
        heading: 'Keep evaluation output structured',
        blocks: [
          { p: 'When a language model grades the answers, wrap each part of the grading prompt in its own XML tag (<system>, <context>, <scoring_rubric>, <instructions>) so instructions and data never blur together. Then validate the grader\'s reply against a strict schema, such as a Pydantic model in Python or a Zod or TypeScript type in JavaScript projects. A reply that does not parse counts as a failed run, so every run gives results you can compare.' },
        ],
      },
      {
        id: 'websites',
        heading: 'Test cases for a website launch',
        blocks: [
          { p: 'The same idea applies to a website going live. Sightline turns every audit into a launch test plan. Each case has an id such as SEO-01 or SEC-03, a priority from P0 (must fix before launch) to P2, steps, and an expected result. Cases linked to an automatic check take their pass or fail status from the audit; the rest, such as keyboard-only navigation or a screen reader pass, are marked for a person to verify.' },
          { p: 'You can export the plan as CSV for a spreadsheet, as Markdown for a ticket, or as a Playwright test file, and the CLI can fail a CI build when the score drops below a threshold.' },
        ],
      },
    ],
    faq: [
      { q: 'What should a test case contain?', a: 'At minimum an id, the input, the expected result and how a result is judged. For AI features add the context a reviewer needs, the facts the answer must include, patterns it must not contain, and whether a failure blocks release.' },
      { q: 'Why use JSONL for test cases?', a: 'One case per line makes files easy to append to, diff in Git and stream into an evaluation script without loading everything at once.' },
      { q: 'What is the difference between a release split and a regression split?', a: 'The release split is a held-out set you only run before shipping, so it measures real quality. The regression split collects past failures so the same bug cannot come back unnoticed.' },
    ],
  },
  {
    slug: 'image-seo',
    title: 'Image SEO checklist: alt text, aspect ratios, C2PA and SynthID',
    short: 'Image SEO checklist',
    description: 'Image SEO in practice: alt text, file names, sizes and lazy loading, native aspect ratios, C2PA Content Credentials, SynthID watermarks and how image quality is measured.',
    keywords: ['image SEO', 'image SEO checklist', 'alt text', 'C2PA content credentials', 'SynthID', 'image aspect ratio', 'AI image metadata'],
    published: '2026-12-03',
    updated: '2026-12-03',
    intro: 'Images bring search traffic through image results and help a page rank when they explain what the text describes. They also slow pages down more than anything else. This checklist covers the basics search engines read, then the newer provenance signals that travel with AI-generated and edited images.',
    sections: [
      {
        id: 'basics',
        heading: 'The basics search engines read',
        blocks: [
          { ul: [
            'Alt text that says what the image shows, in plain words. Use alt="" for purely decorative images so screen readers skip them.',
            'A descriptive file name, such as sightline-audit-report.png rather than IMG_0042.png.',
            'Width and height attributes on every <img>, so the browser reserves space and the layout does not jump (CLS).',
            'Modern formats (WebP or AVIF) and srcset, so phones download small files.',
            'loading="lazy" on images below the fold, but never on the main image at the top, which should load first.',
            'The image close to the text it illustrates, with a caption where it helps.',
          ] },
        ],
      },
      {
        id: 'aspect-ratio',
        heading: 'Use native aspect ratios',
        blocks: [
          { p: 'Generate and serve images and video at the shape they will be shown in: 1920x1080 for widescreen, 1080x1920 for vertical. Cropping a square image into a wide slot cuts off the subject and tends to frame it badly. Stretching an image to a box with a different ratio distorts it, and Sightline flags images displayed at the wrong aspect ratio in its Best Practices check.' },
        ],
      },
      {
        id: 'c2pa',
        heading: 'C2PA Content Credentials',
        blocks: [
          { p: 'C2PA is an open standard that attaches signed metadata to an image file. The record can say which camera or AI model made the image and what edits followed, and the signature shows whether the record was changed afterwards.' },
          { p: 'The weak spot is that metadata lives in the file header. Converting the format, taking a screenshot or uploading to a platform that recompresses images can strip it. If provenance matters to you, check the final published file, not the one on your desktop.' },
        ],
      },
      {
        id: 'synthid',
        heading: 'Invisible watermarks such as SynthID',
        blocks: [
          { p: 'Google\'s SynthID takes the opposite approach. Instead of metadata, it hides a signal in the pixels (or in the audio waveform) while the content is generated. The signal is designed to survive cropping, re-saving and compression, which removes C2PA metadata. The two complement each other: the watermark says the content came from a model, and Content Credentials can say how it was edited afterwards.' },
        ],
      },
      {
        id: 'quality',
        heading: 'How image quality is measured',
        blocks: [
          { p: 'Teams that generate images at scale need a way to compare versions. Pick-a-Pic and HPS (Human Preference Score) are benchmarks built from people choosing the image they prefer between options for the same prompt. In multi-turn tools, choice accuracy measures whether the model\'s variants match what a user picks, and cross-turn accuracy checks that it keeps matching across a conversation.' },
          { p: 'For a website the simpler test still applies: does the image load fast, show the subject clearly at the size it is displayed, and describe it in alt text?' },
        ],
      },
    ],
    faq: [
      { q: 'Does alt text help SEO?', a: 'Yes. Search engines use alt text to understand what an image shows, which helps it appear in image results, and it is required for accessibility. Sightline reports how many images on a page have no alt attribute.' },
      { q: 'Does C2PA metadata survive uploads?', a: 'Not always. Format conversions, screenshots and platforms that recompress images can remove it. Invisible watermarks such as SynthID are designed to survive those changes.' },
      { q: 'Should I lazy-load every image?', a: 'No. Lazy-load images further down the page, but let the main image at the top load right away, because it is usually what the Largest Contentful Paint metric measures.' },
    ],
  },
  {
    slug: 'sitemap-xml',
    title: 'How to create a sitemap.xml for a new website',
    short: 'Create a sitemap.xml',
    description: 'What a sitemap.xml does, the exact format and limits, how to build one for a brand-new site, how to submit it to Google and Bing, and the mistakes that make search engines ignore it.',
    keywords: ['sitemap.xml', 'how to create a sitemap', 'XML sitemap format', 'submit sitemap to Google', 'sitemap for new website', 'robots.txt sitemap', 'lastmod', 'sitemap index'],
    published: '2026-12-08',
    updated: '2026-12-08',
    intro: 'A sitemap is a plain file that lists the pages you want search engines to find. A brand-new site has no links pointing at it yet, so crawlers have little else to follow. A correct sitemap gets them to your pages sooner. It does not guarantee indexing or rankings. This guide covers the format, how to make one, and how to tell Google and Bing about it.',
    sections: [
      {
        id: 'what',
        heading: 'What a sitemap does and does not do',
        blocks: [
          { p: 'A sitemap is a hint. It tells a crawler which URLs exist and, optionally, when each last changed. Google decides separately whether to crawl and index them. Pages that are thin, duplicated or blocked will stay out of the index however clean the sitemap is.' },
          { p: 'It matters most in three cases: a new site with few inbound links, a large site where some pages sit many clicks from the home page, and a site that publishes often and wants new pages found quickly.' },
        ],
      },
      {
        id: 'format',
        heading: 'The format',
        blocks: [
          { p: 'A sitemap is UTF-8 XML. Each page is a url entry inside a urlset. Only loc is required.' },
          { code: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>https://example.com/</loc>\n    <lastmod>2026-12-08</lastmod>\n  </url>\n  <url>\n    <loc>https://example.com/pricing</loc>\n    <lastmod>2026-11-20</lastmod>\n  </url>\n</urlset>', lang: 'xml' },
          { table: { head: ['Tag', 'Use it?', 'Notes'], rows: [
            ['loc', 'Required', 'The full, canonical address, including https. Escape & as &amp;.'],
            ['lastmod', 'Yes, if accurate', 'Date the page content last changed, in W3C date format (2026-12-08). Google uses it only when it has proven reliable, so do not set every page to today.'],
            ['changefreq', 'Skip', 'Google ignores it.'],
            ['priority', 'Skip', 'Google ignores it. Bing treats it as a weak hint at most.'],
          ] } },
          { p: 'Limits: 50,000 URLs and 50 MB uncompressed per file. Past that, split into several files and list them in a sitemap index.' },
        ],
      },
      {
        id: 'which-pages',
        heading: 'Which pages to include',
        blocks: [
          { ul: [
            'Only canonical URLs. If a page points its canonical tag elsewhere, list the target instead.',
            'Only pages that return 200. Leave out redirects, 404s and pages behind a login.',
            'Nothing marked noindex, and nothing blocked in robots.txt. Listing a page and blocking it sends contradictory signals.',
            'One address per page: pick www or non-www, and http or https, and keep it consistent with your canonical tags.',
            'No tracking parameters such as utm_source or fbclid.',
          ] },
        ],
      },
      {
        id: 'create',
        heading: 'Three ways to create one',
        blocks: [
          { p: 'Generate it from your framework. Next.js builds one from an app/sitemap.ts file, WordPress and Shopify publish one automatically, and most static site generators have a plugin. This is the best option because the file stays current as you add pages.' },
          { p: 'Generate it from a crawl. Run a Sightline audit on the live site. The report ends with a Download sitemap.xml button that lists every indexable page the crawl reached, with 200 status, no noindex, the same host and tracking parameters removed. Upload the file to the root of your site. A crawl of a few pages is a starting point, so re-run it as the site grows.' },
          { p: 'Write it by hand. For a site of five or ten pages, the example above is enough.' },
        ],
      },
      {
        id: 'submit',
        heading: 'Telling search engines about it',
        blocks: [
          { ul: [
            'Add a line to robots.txt: Sitemap: https://example.com/sitemap.xml. Every crawler reads it there.',
            'In Google Search Console, open Sitemaps, enter the path and submit. The report shows how many URLs were discovered and any errors.',
            'In Bing Webmaster Tools, open Sitemaps and submit the same address. Bing can also import your Search Console setup.',
          ] },
          { p: 'For faster discovery of individual changes, Bing and several other engines support IndexNow, a one-request ping. Google does not use it.' },
        ],
      },
      {
        id: 'mistakes',
        heading: 'Mistakes that make a sitemap useless',
        blocks: [
          { table: { head: ['Mistake', 'Effect', 'Fix'], rows: [
            ['Lists redirected or 404 URLs', 'Wastes crawl budget; Search Console reports errors', 'Regenerate from live, 200-status pages'],
            ['Mixes http and https, or www and non-www', 'Duplicate signals', 'Use the canonical address everywhere'],
            ['Every lastmod is today', 'Google learns to ignore your dates', 'Update lastmod only when content changes'],
            ['Lists noindex pages', 'Contradictory instructions', 'Remove them or drop the noindex'],
            ['Served from a different host', 'Ignored unless verified for that host', 'Serve it from the same domain it describes'],
          ] } },
        ],
      },
    ],
    faq: [
      { q: 'Do I need a sitemap if my site is small?', a: 'Google says a sitemap may not be needed if the site is small and well linked. A new site still benefits, because it helps crawlers find pages before other sites link to them.' },
      { q: 'Where should sitemap.xml live?', a: 'At the root, such as https://example.com/sitemap.xml. A sitemap can only list URLs at or below its own location, so a root file covers the whole site.' },
      { q: 'How long until Google reads it?', a: 'Often within days, but there is no fixed time. Search Console shows when it last read the file and how many URLs it found.' },
      { q: 'Does a sitemap improve rankings?', a: 'No. It helps pages get discovered. Ranking depends on content, links and page experience.' },
    ],
  },
  {
    slug: 'open-graph-tags',
    title: 'Open Graph tags: make shared links look right on every platform',
    short: 'Open Graph tags',
    description: 'The Open Graph and Twitter card tags that control link previews on Facebook, LinkedIn, WhatsApp, Slack and X: required tags, image sizes, limits, and how to test and fix a preview.',
    keywords: ['Open Graph tags', 'og:image size', 'link preview', 'Twitter card', 'social share preview', 'og:title', 'og:description', 'OG debugger'],
    published: '2026-12-08',
    updated: '2026-12-08',
    intro: 'When someone pastes your link into a chat or a post, the platform fetches the page and reads a handful of meta tags to build the preview. Without them it guesses, and the guess is often a blank card or the wrong image. Open Graph tags, a protocol Facebook introduced, are now read by almost every platform. This guide lists the tags that matter and the limits that cause previews to fail.',
    sections: [
      {
        id: 'tags',
        heading: 'The tags every page needs',
        blocks: [
          { code: '<meta property="og:type" content="website">\n<meta property="og:url" content="https://example.com/pricing">\n<meta property="og:title" content="Pricing | Example">\n<meta property="og:description" content="Plans start free. Pay only when you outgrow them.">\n<meta property="og:image" content="https://example.com/og/pricing.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="The Example pricing table with three plans">\n<meta property="og:site_name" content="Example">\n<meta name="twitter:card" content="summary_large_image">', lang: 'html' },
          { ul: [
            'og:url should equal the page\'s canonical URL, so likes and shares count on one address.',
            'og:type is website for most pages and article for posts.',
            'Use an absolute https address for the image. Relative paths and http addresses fail on several platforms.',
            'X (Twitter) falls back to the Open Graph title, description and image. It only needs twitter:card.',
          ] },
        ],
      },
      {
        id: 'image',
        heading: 'Image size, format and weight',
        blocks: [
          { table: { head: ['Property', 'Target', 'Why'], rows: [
            ['Dimensions', '1200 × 630 px (1.91:1)', 'Sharpest large card on Facebook, LinkedIn and X. Below 600 × 315 most platforms show a small thumbnail or none.'],
            ['Format', 'PNG or JPEG', 'WebP, AVIF and SVG are not shown everywhere.'],
            ['File size', 'Under 8 MB; aim for under 600 KB', 'Facebook ignores larger files. WhatsApp and Slack may skip images over about 600 KB.'],
            ['Safe area', 'Keep text away from the edges', 'Some apps crop to a square or a wider banner.'],
            ['Response', 'HTTP 200, content-type image/*', 'A redirect to a login page or an HTML error page breaks the preview.'],
          ] } },
        ],
      },
      {
        id: 'text',
        heading: 'Title and description length',
        blocks: [
          { p: 'There is no formal limit, but platforms cut text. Keep og:title under about 60 characters and og:description under about 110 so neither is truncated in the narrowest previews. Write the description for a person deciding whether to click, not as a keyword list.' },
        ],
      },
      {
        id: 'cache',
        heading: 'Why your fix does not show up',
        blocks: [
          { p: 'Platforms cache previews, sometimes for weeks. After you change a tag, ask the platform to fetch it again: the Facebook Sharing Debugger and the LinkedIn Post Inspector both have a re-scrape button. WhatsApp and Slack refresh on their own schedule; adding a harmless query string such as ?v=2 to the link forces a fresh fetch.' },
          { p: 'Tags must be in the HTML the server sends. Crawlers for link previews generally do not run JavaScript, so tags injected on the client are invisible to them.' },
        ],
      },
      {
        id: 'check',
        heading: 'Checking your site with Sightline',
        blocks: [
          { p: 'A Sightline audit reads the tags on your page and flags what is missing or wrong: absent og:title, description, image or url; duplicated tags; text that will be cut; an image with no declared size or alt text; og:url that disagrees with the canonical; a missing or invalid Twitter card. It also fetches the image itself and fails the check if it returns an error, is not an image, or is too large.' },
        ],
      },
    ],
    faq: [
      { q: 'Is og:image required?', a: 'Not by the protocol, but without it most platforms show a text-only card or pick an image from the page at random.' },
      { q: 'Do Open Graph tags affect Google rankings?', a: 'No. They control previews on social and chat platforms. They can still bring traffic indirectly, because a clear preview gets more clicks.' },
      { q: 'Do I need separate Twitter tags?', a: 'Only twitter:card. X reads the Open Graph tags for everything else, and you can add twitter:title or twitter:image if you want different text there.' },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export const guidePath = (g: Guide) => `/guides/${g.slug}`;
