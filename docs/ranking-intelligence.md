# Ranking Intelligence (beta)

Search data and a ranking-readiness estimate on top of Sightline's audits. Keys live in the server's environment, never in the browser. Copy `web/.env.example` and set only what you use.

| Integration | Env | Status | Notes |
| --- | --- | --- | --- |
| Google PageSpeed Insights | `GOOGLE_PSI_API_KEY` | Works | Free. Works without a key at a low quota. `POST /api/intelligence/psi` |
| Bing Webmaster | `BING_WEBMASTER_API_KEY` | Works, owner only | Free. The site must be verified in Bing Webmaster Tools. `POST /api/intelligence/bing` |
| IndexNow | `INDEXNOW_KEY` | Works, owner only | Free. Host the key at `https://yoursite/<key>.txt`. Bing, Yandex and others use it; Google does not. `POST /api/intelligence/indexnow` with `confirm: true` |
| Google Search Console | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` | Planned | Each user must sign in with Google (OAuth), so it needs a sign-in flow. |
| Google Ads Keyword Planner | `GOOGLE_ADS_DEVELOPER_TOKEN` | Planned | Google must approve the developer token and the use. Ads "competition" is advertiser competition, not organic difficulty. |

`GET /api/intelligence/status` says which keys are set (never their values). The Bing and IndexNow routes use **your** keys, so they stay off until you set `INTELLIGENCE_TOKEN` and then require `Authorization: Bearer <token>`.

## Ranking readiness

`POST /api/intelligence/readiness` with `{ "report": <an audit report> }` returns a 0 to 100 estimate and the parts behind it.

| Part | Weight | From |
| --- | --- | --- |
| Content relevance and search intent | 25 | title, description, headings, content depth (a proxy) |
| Technical SEO | 20 | SEO audit score |
| Crawlability and indexing | 15 | indexable, robots.txt, canonical, language |
| Performance and mobile | 10 | performance score or mobile audit |
| Structured data | 5 | JSON-LD |
| Backlinks and authority | 15 | **not measured** |
| Content originality | 10 | **not measured** |

The weights are Sightline's own. Nobody outside Google or Bing knows their ranking systems, so this says how well a page is set up, not where it will rank. Missing parts are left out and the rest are scaled to 100.

## Not built yet

Search Console and Google Ads (above), keyword research and difficulty tools, keyword gap analysis, historical tracking, and per-user accounts. Keyword volume needs the Ads API or a paid data source; difficulty has to be calculated separately from search results.
