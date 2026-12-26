# Ranking Intelligence (beta)

Search data and a ranking-readiness estimate on top of Sightline's audits. Keys live in the server's environment, never in the browser. Copy `web/.env.example` and set only what you use.

| Integration | Env | Status | Notes |
| --- | --- | --- | --- |
| Search results (titles and descriptions) | `GOOGLE_CSE_API_KEY` + `GOOGLE_CSE_ID`, or `SERPAPI_KEY`, or `BRAVE_SEARCH_API_KEY` | Works, owner only | Real top-result titles and descriptions for a phrase, with what they share and what to change in your own. Google's Programmable Search is official with a small free daily quota; SerpAPI is paid; Brave has a free tier. `POST /api/intelligence/serp` |
| Google PageSpeed Insights | `GOOGLE_PSI_API_KEY` | Works | Free. Works without a key at a low quota. `POST /api/intelligence/psi` |
| Bing Webmaster | `BING_WEBMASTER_API_KEY` | Works, owner only | Free. The site must be verified in Bing Webmaster Tools. `POST /api/intelligence/bing` |
| IndexNow | `INDEXNOW_KEY` | Works, owner only | Free. Host the key at `https://yoursite/<key>.txt`. Bing, Yandex and others use it; Google does not. `POST /api/intelligence/indexnow` with `confirm: true` |
| Google Search Console | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI`, `SESSION_SECRET` | Works, per user | Free. Each visitor signs in with Google (read-only) and sees only their own sites. See below. |
| Amazon product listings | `APIFY_TOKEN` | Works, owner only | Paid per product by your Apify account. Reads one product and says what to improve in the listing. See [amazon.md](amazon.md). `POST /api/amazon/listing` |
| Google Ads Keyword Planner | `GOOGLE_ADS_DEVELOPER_TOKEN` | Planned | Google must approve the developer token and the use. Ads "competition" is advertiser competition, not organic difficulty. |

`GET /api/intelligence/status` says which keys are set (never their values). The Bing, IndexNow and Amazon routes use **your** keys, so they stay off until you set `INTELLIGENCE_TOKEN` and then require `Authorization: Bearer <token>`.

## Verify the site in Google and Bing

In Search Console and Bing Webmaster Tools choose the **HTML tag** method and copy the `content` value into `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION`, then rebuild and deploy. DNS verification needs no setting here. Submit `https://sightaud.com/sitemap.xml` in both tools. Bing can also import a site straight from Search Console.

## Search Console setup

1. In Google Cloud Console create a project, enable the **Google Search Console API**, and configure the OAuth consent screen (scope `webmasters.readonly`).
2. Create an **OAuth client ID** of type *Web application* and add `https://sightaud.com/api/intelligence/gsc/callback` as an authorized redirect URI.
3. Set the four variables above on the server. `SESSION_SECRET` is any long random string.
4. Open `/tools/ranking-intelligence` and press **Connect Google Search Console**.

Routes: `GET /gsc/login`, `GET /gsc/callback`, `GET /gsc/sites`, `POST /gsc/performance`, `POST /gsc/inspect`, `POST /gsc/logout` (all under `/api/intelligence`). The sign-in is read-only and online (no refresh token): the access token sits in an AES-256-GCM encrypted httpOnly cookie for under an hour, nothing is stored on the server, and a visitor can only see sites verified under their own Google account. While the OAuth app is in Google's *Testing* mode only the test users you list can sign in; public use needs Google's verification of the consent screen.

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

Google Ads (above), keyword research and difficulty tools, keyword gap analysis, historical tracking, and per-user accounts. Keyword volume needs the Ads API or a paid data source; difficulty has to be calculated separately from search results.
