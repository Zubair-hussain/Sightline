# Changelog

## 1.2.0 — usage details for 20 languages

- **Localhost checker** (Mac and Linux app, command line and AI apps): see your link preview before you deploy, with the picture taken from your dev server. It works with any language or framework, finds running sites by itself, and the page is in 14 languages
  - What each of 13 search, AI and social bots gets: the robots.txt line that blocks it, noindex, or an error
  - Addresses bots read (canonical, og:url, og:image, hreflang, sitemap, robots.txt): empty, relative, placeholder, still localhost, or another domain
  - `sightline local 3000`, with `--fail-on-found` to stop a deploy, and the MCP tool `check_localhost`
- `sightline localhost:3000` now uses http:// by itself
- The Open Graph checker lists every suggestion, not only how many there are
- **Free tools in the desktop app and the web app**: the Open Graph checker and the sitemap generator run inside the app, with links to the other tools
- **Locked servers**: every request between our servers is signed, and the API answers only our own pages and the owner. Other websites and scripts get 401
- **Home screen and app icons**: Sightline and Search Lab can be installed on iPhone, Android and computers, and every server has its own favicon
- **Cleaner web app menu**: a three-line button opens a sidebar with every page and free tool
- **Feedback**: a Feedback page in the desktop app, the web app and on sightaud.com/feedback, "Report a wrong result" on every problem in a report, `sightline feedback` on the command line and `send_feedback` for AI apps. Each opens a filled-in GitHub issue that you read and post yourself
- **Copy the report for your AI agent**: every finished audit is also written as instructions for Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI, Windsurf, ChatGPT or Claude, ready to paste, with the website, its languages, framework and hosting
- **Details for every language**: `sightline details <language> <task>` (also `/details`) shows working code for 20 languages and 54 tasks. The pages are in docs/details on GitHub, linked from sightaud.com/package/details
- **For AI assistants**: the MCP server has a `get_details` tool and a `details` prompt; AGENTS.md and docs/details/ARCHITECTURE.md describe the project
- **Amazon listing audit**: `sightline amazon <link or ASIN>` reads a product through Apify and says what to improve. Needs your own Apify token. See docs/amazon.md
- **A subdomain for each backend**: server, amazon, intelligence and weekly on sightaud.com
- **Security**: the web audit refuses every form of a private address and checks it again when it connects; pages, robots.txt files and sitemaps written to hang the audit are stopped; exported CSV files cannot run formulas; forms on other websites cannot call the API
- **Empty image descriptions**: the audit lists images with `alt=""`, which Bing may report as missing. It is a notice and does not lower the score
- Desktop app updated to Electron 45
- Fixed: the form label check failed on pages with unusual ids
- Fixed: when several checks were switched on or off, only the last click was remembered

## 1.1.2 — npm package, unused code finder and new free tools

- **npm package**: `npx @zubair-hussain/sightline` runs the command line and `sightline-mcp` the MCP server, with nothing to clone. This is an early release: if something does not work, check docs/ISSUES.md and report it
- **Issue index**: docs/ISSUES.md lists where to report each kind of problem, the labels, and known problems with workarounds
- **Open Graph checker**: a LinkedIn preview, and what the site is built with (platform, WordPress theme and version, builders and plugins)
- **Weekly report**: choose the weekday and time; reports arrive on that day only, rounded to the nearest hour in your time zone
- **Unused code finder**: `sightline unused <folder>` finds code that is written but never used in TypeScript, JavaScript, Rust, Java and CSS, and writes a log with the file and line of every item. A name used even once anywhere is not reported. See docs/unused-code
- **Free tools on sightaud.com**: Open Graph checker, sitemap generator, Impression check and Ranking Intelligence, now linked from the web app menu
- **Package page**: install the command line and the MCP server for your AI editor from sightaud.com/package
- **Open Graph and social preview checks**: text length, image address (absolute https), declared size against 1200x630, alt text, og:url against the canonical, duplicates, type, site name, locale and valid Twitter/X card types

## 1.1.1 — Linux .rpm and download fixes

- Fixed: the Linux .rpm package (Fedora, RHEL) is now built and published
- Fixed: download buttons on sightaud.com never lead to a missing file; if an installer is unavailable you are taken back to the download section
- Fixed: terms and the What's new tab build correctly in every deployment

## 1.1.0 — security audits, secrets scanner, terms and updates

- **Cloudflare security audit**: Content-Security-Policy quality and other protection headers, security.txt, email spoofing protection (SPF, DMARC, MTA-STS), subdomain takeover, origin servers revealed by certificate-transparency logs, and with an API token: WAF managed rules, rate limiting, Bot Fight Mode and leaked-credential detection
- **Exposed secrets scanner**: 51 kinds of API keys, tokens, private keys and database passwords on websites (including public source maps and leaked .env or .git files), in folders and in the full Git history; masked results; optional read-only key verification for your own site or code; new sightline secrets command
- **Code coverage in reports**: totals, used and unused bars, your own versus third-party code, the biggest wins and every file
- **What's new**: the app tells you when a new version is available and shows what changed; it never installs anything by itself
- **Terms of use**: shown in the installers, before downloading from sightaud.com and when the app first starts
- The app window is sandboxed and refuses camera, microphone, location and other permission requests
- Fixed: placeholders such as the website name in the memory-test dialog were shown as {host}
- Fixed: Windows, macOS and Linux installers are built again

## 1.0.0 — first public release

- Cloudflare-hosted frontend with a custom audit router, shared rate and capacity limits, health probes and interchangeable Vercel, Netlify and Render API replicas
- Compressed Sightline intro video, editable video source, live deployment link and health-status badge
- 10 audits: SEO, hreflang, links, website health & security, performance (Core Web Vitals), Lighthouse-style scores, code coverage, iPhone & iPad, memory leaks, Cloudflare & DNS
- Lighthouse-style Performance / Accessibility (axe-core) / Best Practices / SEO scores with mobile throttling and Speed Index
- Memory-leak test with automatic or custom steps and a safety confirmation before any interaction
- Launch-day test plan with CSV, Markdown and Playwright exports
- PDF/HTML reports styled with the audited site's brand, with desktop and iPhone screenshots
- Desktop app for Windows, macOS (universal) and Linux; web app; CLI; MCP server for AI apps
- 14 languages including right-to-left Arabic and Urdu
