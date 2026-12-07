# Low-value ("AI slop") content signals

Sightline's SEO audit now includes `quality.overall`, an estimate of whether a page reads like mass-produced, low-effort content.

## What it is, and is not

Google does not penalize content for being written with AI. Its spam policy on **scaled content abuse** targets pages produced at scale mainly to rank, however they were made. Reliable AI detection does not exist (detectors misfire, open models carry no watermark), so Sightline does **not** try to say who or what wrote a page. It measures patterns that mass-produced pages share and helpful pages usually lack, and reports a risk of **low, medium or high** with the reasons. Treat it as a prompt to review the page, not a verdict.

## Signals (measured on the page's main text, 150+ words)

| Signal | Why it matters |
| --- | --- |
| Stock phrases per 1,000 words ("in today's fast-paced", "delve into", "game-changer", "it's important to note"...) | Filler typical of unreviewed generated text |
| Sentence-length variation | Flat rhythm; natural writing varies |
| Repeated four-word phrases | Padding and repetition |
| Concrete specifics (numbers, names, quotes) and first-hand detail ("we tested", "in my experience") | Helpful pages contain things only someone who did the work would know |
| Generic headings (Introduction, Conclusion, Key takeaways) | Template structure |
| Author, date and outside sources | Basic trust and accountability signals |
| Ad units and affiliate links | Monetization density (disclosure matters) |

Points are added per signal; trust signals subtract a little. 8 or more is high, 4 to 7 medium.

## Not measured (yet)

Site-wide publishing velocity (dozens of new pages a day), content duplicated across a network of sites, expired-domain reuse and site-reputation abuse need crawl or history data that one audit does not have. Search quality raters and Google's own systems also use signals Sightline cannot see.

## Fixing a flagged page

Add what only you can: your own tests and numbers, named sources, a real author with a bio, dates, and remove filler. Publish fewer, more useful pages.
