<div align="center">

<img src="build/icon.png" width="112" alt="Sightline logo">

# Sightline

**Every detail. Audited.**

A free, open-source **website audit tool** that runs an SEO audit, Lighthouse-style scores, Core Web Vitals, accessibility checks, a broken-link check, hreflang validation, JavaScript/CSS code coverage, **memory-leak detection**, iPhone/iOS Safari testing and a Cloudflare & DNS review — in **one click**, explained in plain language.

[![CI](https://github.com/Zubair-hussain/Sightline/actions/workflows/ci.yml/badge.svg)](https://github.com/Zubair-hussain/Sightline/actions/workflows/ci.yml)
[![Deployment status](https://img.shields.io/website?url=https%3A%2F%2Fsightaud.com%2Fhealthz&label=deployment&up_message=live&down_message=unavailable&logo=cloudflare)](https://sightaud.com)
[![CodeQL](https://github.com/Zubair-hussain/Sightline/actions/workflows/codeql.yml/badge.svg)](https://github.com/Zubair-hussain/Sightline/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Platforms](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Web-lightgrey)
![MCP](https://img.shields.io/badge/MCP-server-6e56cf)
[![npm](https://img.shields.io/npm/v/@zubair-hussain/sightline?logo=npm&label=npm)](https://www.npmjs.com/package/@zubair-hussain/sightline)

[Download](#-download) · [npm](#-npm-package) · [Features](#-what-sightline-checks) · [Architecture](#-system-architecture) · [MCP](#-ai-apps-mcp-server) · [CLI](#-command-line-interface) · [Report a problem](docs/ISSUES.md) · [Discussions](https://github.com/Zubair-hussain/Sightline/discussions)

[Open Sightline online](https://sightaud.com) · [Start a website audit](https://sightaud.com/app)

<img src="web/public/assets/app-report.png" alt="Sightline website audit report showing an overall score and scores for each audit category" width="860">

</div>

> [!NOTE]
> **The npm package is a new release and may not work correctly everywhere yet.** If something fails or a result looks wrong, check the [issue index](docs/ISSUES.md) first. If someone already reported the same problem, add a 👍 and your details there; if not, [open an npm package issue](https://github.com/Zubair-hussain/Sightline/issues/new?template=npm_package.yml). Every report helps.

## Watch the intro

[Watch the 40-second Sightline intro video](https://github.com/Zubair-hussain/Sightline/blob/feat/social-preview/video/renders/sightline-intro.mp4) (720p MP4, 1.47 MB, with audio).

The editable video project, scenes and assets are in [`video/`](video/). To preview or render it locally:

```bash
cd video
npm run dev       # open the HyperFrames preview
npm run render    # render the video to MP4
```

See [`video/CREDITS.md`](video/CREDITS.md) for media credits.

---

## Table of contents

1. [What is Sightline?](#-what-is-sightline)
2. [Who it is for](#-who-it-is-for)
3. [What Sightline checks](#-what-sightline-checks)
4. [Download](#-download)
5. [Quick start](#-quick-start)
6. [npm package](#-npm-package)
7. [How an audit works](#-how-an-audit-works)
8. [System architecture](#-system-architecture)
9. [Audit modules in depth](#-audit-modules-in-depth)
10. [Scoring methodology](#-scoring-methodology)
11. [Reports](#-reports)
12. [Launch-day test plan](#-launch-day-test-plan)
13. [Memory-leak test and safety](#-memory-leak-test-and-safety)
14. [Exposed-secrets scanner](#-exposed-secrets-scanner)
15. [AI apps (MCP server)](#-ai-apps-mcp-server)
16. [Command-line interface](#-command-line-interface)
17. [Web version and HTTP API](#-web-version-and-http-api)
18. [Security and privacy model](#-security-and-privacy-model)
19. [Deployment](#-deployment)
20. [Configuration reference](#-configuration-reference)
21. [Project structure](#-project-structure)
22. [Tech stack](#-tech-stack)
23. [How Sightline compares](#-how-sightline-compares)
24. [FAQ](#-faq)
25. [Roadmap](#-roadmap)
26. [Report a problem](#-report-a-problem)
27. [Contributing](#-contributing)
28. [License](#license)

---

## 💡 What is Sightline?

Before a website goes live, teams usually juggle many separate tools: Lighthouse for speed, an SEO crawler, a broken-link checker, an hreflang validator, Chrome DevTools for memory and coverage, a real iPhone for Safari quirks, and the Cloudflare dashboard. Each tool speaks its own language, and none of them produce one report you can hand to a client.

**Sightline runs all of these audits together** and turns the results into one scored report. Every finding says **what is wrong, why it matters and how to fix it**, so marketers, founders, QA testers and developers can all act on it.

It ships as:

- 🖥 a **desktop app** for Windows, macOS and Linux (all 10 audits),
- 🌐 a **web app** that runs in any browser (5 server-side audits),
- ⌨️ a **command-line tool** for CI pipelines,
- 🤖 an **MCP server** so AI assistants and AI code editors can run audits for you.

## 👥 Who it is for

| You are… | Sightline helps you… |
|---|---|
| A **founder or marketer** launching a site | Get a plain-language checklist of what to fix before launch |
| An **agency or freelancer** | Hand clients a PDF report styled in *their* brand colours and logo |
| An **SEO specialist** | Audit titles, indexability, sitemaps, structured data and hreflang return tags |
| A **QA tester** | Generate a launch-day test plan with automated pass/fail evidence |
| A **front-end developer** | Find memory leaks, unused JavaScript/CSS, layout shifts and iOS Safari bugs |
| A **DevOps / platform engineer** | Verify TLS, security headers, Cloudflare caching and DNS security |

## 🔍 What Sightline checks

| Audit | Highlights | Where it runs |
|---|---|---|
| **Lighthouse-style scores** | Performance, Accessibility, Best Practices and SEO (0–100) on a throttled mobile or desktop profile, including Speed Index | Desktop |
| **SEO** | Title, meta description, headings, canonical, robots.txt, noindex, XML sitemap, JSON-LD, Open Graph and Twitter/X card checks (tag text length, image URL and size, og:url vs canonical), duplicate titles across a crawl | Desktop · Web · CLI |
| **Core Web Vitals** | LCP, FCP, CLS, TBT, TTFB, page weight, JavaScript size, console errors, failed requests | Desktop |
| **Code coverage** | Unused JavaScript and CSS per file, like the Chrome DevTools Coverage tab | Desktop |
| **Broken links** | Every `<a href>`: 404/5xx, redirect chains, empty and `javascript:` links, missing link text, unsafe `target=_blank` | Desktop · Web · CLI |
| **Hreflang** | ISO 639-1 / 3166-1 codes, `x-default`, self-reference, conflicts and **return tags** verified on every language version | Desktop · Web · CLI |
| **Memory leaks** | JS heap, DOM nodes, event listeners, timers and detached nodes across repeated use, behind a safety confirmation | Desktop |
| **iPhone & iPad** | iOS Safari emulation: 44 pt tap targets, input auto-zoom, safe areas, `100vh`, touch icon, Universal Links, device screenshot | Desktop |
| **Website health** | HTTPS, TLS expiry and version, HSTS, CSP, clickjacking, cookies, compression, caching, HTTP/3, mixed content, accessibility basics | Desktop · Web · CLI |
| **Cloudflare & DNS** | Proxy detection, edge caching, minimum TLS, origin-IP exposure, DNSSEC, CAA, SPF/DMARC, optional zone-settings review via API | Desktop · Web · CLI |
| **Cloudflare security** | CSP quality, Referrer/Permissions-Policy, nosniff, COOP, `security.txt`, SPF `-all` / DMARC `p=reject` / MTA-STS, subdomain takeover, origins revealed by certificate-transparency logs; with a token: WAF managed rules, rate limiting, Bot Fight Mode, leaked-credential detection | Desktop · Web · CLI |
| **Exposed secrets** | 51 kinds of API keys, tokens, private keys and database passwords in the page, scripts and **public source maps**, plus leaked `.env`, `.git` and other files; also folders and full **Git history**; optional read-only key verification | Desktop · Web · CLI |

## ⬇️ Download

| Platform | Installer |
|---|---|
| **Windows 10/11** (x64, runs on ARM via emulation) | [`Sightline-Setup-x64.exe`](https://github.com/Zubair-hussain/Sightline/releases/latest/download/Sightline-Setup-x64.exe) |
| **macOS 11+** (universal: Apple Silicon M1–M4 and Intel) | [`Sightline-mac-universal.dmg`](https://github.com/Zubair-hussain/Sightline/releases/latest/download/Sightline-mac-universal.dmg) |
| **Linux** | [AppImage](https://github.com/Zubair-hussain/Sightline/releases/latest/download/Sightline-linux-x86_64.AppImage) · [.deb](https://github.com/Zubair-hussain/Sightline/releases/latest/download/Sightline-linux-amd64.deb) · [.rpm](https://github.com/Zubair-hussain/Sightline/releases/latest/download/Sightline-linux-x86_64.rpm) |

> The installers have no paid certificate yet, so your computer asks once. **macOS**: open Sightline, then go to **System Settings → Privacy & Security** and choose **Open Anyway** (on macOS 14 and older, right-click the app → **Open**). **Windows**: choose **More info → Run anyway**. Signing with a certificate is tracked in [#3](https://github.com/Zubair-hussain/Sightline/issues/3).

### Themes and layouts

On a **Mac**, **Settings** has 13 themes and 13 layouts, in the Mac app and in the web app. Any theme works with any layout, and both are saved as soon as you choose them. Windows and Linux have Automatic, Light and Dark.

| Split view in Analyst | Cards in Analyst Night | Mosaic in Forest |
|---|---|---|
| ![Sightline in the Split view layout with the Analyst theme: the score on the left, the results on the right](web/public/assets/looks/split.webp) | ![Sightline in the Cards layout with the Analyst Night theme: the report as separate sheets](web/public/assets/looks/cards.webp) | ![Sightline in the Mosaic layout with the Forest theme: the report as tiles of different sizes](web/public/assets/looks/bento.webp) |

- **Themes**: Automatic, Light, Dark, Studio, Studio Light, Crimson, Analyst, Analyst Night, Forest, Sand, Violet, Slate, High contrast
- **Layouts**: Classic, Sidebar, Side panel, Dock, Floating bar, Split view, Cards, Mosaic, Compact, Wide, Focus, Magazine, Blueprint

### Share picture maker

Makes the picture people see when your link is shared, on Mac, Linux and with the package. It runs on your computer; Google's Nano Banana 3 is an extra. Details: [docs/share-pictures.md](docs/share-pictures.md).

### Languages

The app is in **100 languages** on Mac, Linux and phones, and in English on Windows. It starts in your computer's language; choose another one in **Settings** or at the bottom of the page. 14 of them are translated almost fully. The other 86 have the everyday texts (menus, buttons, the report, history and settings), and show longer explanations in English. Corrections are welcome: they are one line per language in `renderer/src/i18n-world.ts`.

## 🚀 Quick start

**Desktop app** — install, type a website address, press **Audit**.

**npm (no clone)** — needs Node.js 20 or newer

```bash
npx @zubair-hussain/sightline example.com --html report.html
```

**From source**

```bash
git clone https://github.com/Zubair-hussain/Sightline.git
cd Sightline
npm install
npm start          # desktop app
npm run web        # website + web app (Next.js) on http://localhost:3000
```

**Command line**

```bash
npm run build
node out/cli/sightline.js example.com --html report.html --test-cases test-plan.csv
```

## 📦 npm package

[`@zubair-hussain/sightline`](https://www.npmjs.com/package/@zubair-hussain/sightline) puts the command line and the MCP server on npm, so you can audit a site without cloning this repository. Feature overview: [sightaud.com/news](https://sightaud.com/news).

```bash
npx @zubair-hussain/sightline https://your-site.com          # run once
npm install -g @zubair-hussain/sightline                      # or install the `sightline` command
```

| Feature | Command |
|---|---|
| Website audit: SEO (with the AI slop content check), hreflang, links, website health, Cloudflare, security | `sightline https://your-site.com` |
| HTML and JSON reports | `--html report.html --json report.json` |
| Launch-day test cases (CSV, Markdown or Playwright) | `--test-cases tests.csv` |
| Fail a CI build below a score | `--fail-under 80` |
| Secret scanner for a site, folder or git history | `sightline secrets ./my-project` |
| Unused code finder (TypeScript, JavaScript, Rust, Java, CSS) | `sightline unused ./src` |
| Known vulnerabilities in Blood language projects (experimental) | `sightline blood ./my-project` |
| Share pictures (Open Graph images) from a title or a page | `sightline og "My title" --count 4` |
| Report a problem or an idea: fills in a GitHub issue for you to read and post | `sightline feedback "The links check stops halfway"` |
| Amazon listing audit (needs your own Apify token) | `sightline amazon <link or ASIN>` |
| MCP server for AI editors | `npx -y --package=@zubair-hussain/sightline sightline-mcp` |

**Not included:** performance, Lighthouse, iPhone, memory-leak and code coverage audits need a browser engine and run in the [desktop app](#-download).

> [!IMPORTANT]
> This is an early release and may not work correctly on every system or site. Known problems and workarounds are in the [issue index](docs/ISSUES.md). Found the same problem as someone else? Add a 👍 to their issue. Found a new one? [Report it](https://github.com/Zubair-hussain/Sightline/issues/new?template=npm_package.yml) with the command, the output, and your Node.js version.

## ⚙️ How an audit works

```mermaid
sequenceDiagram
    autonumber
    participant U as You
    participant UI as Sightline UI
    participant E as Audit engine
    participant S as Audited website
    participant B as Hidden browser (desktop only)

    U->>UI: Enter URL, press Audit
    UI->>UI: Memory test? Show safety confirmation
    UI->>E: runAudit(url, modules)
    E->>S: Fetch page, robots.txt, sitemap
    E->>S: Crawl internal pages, check links, alternates, TLS, DNS
    E->>B: Performance, Lighthouse-style, coverage, iPhone, memory
    B->>S: Load page in a private, sandboxed session
    B-->>E: Metrics, screenshots, coverage, heap samples
    E->>E: Score each category, detect brand, generate test plan
    E-->>UI: Report (streamed progress, then result)
    UI-->>U: Scored report, PDF/HTML/JSON, test-plan exports
```

Each module returns a list of **checks** — `pass`, `warn`, `fail` or `info` — with a detail, an optional list of affected items and a plain-language fix. Modules run with individual time limits, so one slow website feature never blocks the whole report.

## 🏗 System architecture

```mermaid
flowchart TB
    subgraph Clients
        D["🖥 Desktop app<br/>(Electron)"]
        W["🌐 Web app<br/>(browser)"]
        C["⌨️ CLI"]
        M["🤖 AI apps<br/>(MCP clients)"]
    end

    subgraph Shared["Audit engine — src/engine (Node.js, TypeScript)"]
        O["Orchestrator<br/>index.ts"]
        SEO["SEO + crawler"] --- HL["Hreflang"] --- LK["Links"]
        WS["Website health"] --- CF["Cloudflare & DNS"] --- BR["Brand detection"]
        TC["Test-case generator"] --- RH["Report renderer"] --- LS["Lighthouse scoring"]
    end

    subgraph Browser["Browser audits — src/electron/audits"]
        PF["Core Web Vitals"] --- LH["Lighthouse-style + axe-core"]
        CV["Code coverage"] --- MB["iPhone & iPad"] --- ML["Memory leaks"]
        PR["Sandboxed probe<br/>(Chrome DevTools Protocol)"]
    end

    D -- IPC --> O
    W -- "HTTP + NDJSON stream" --> SV["Website &amp; API<br/>web/ (Next.js)"] --> O
    C --> O
    M -- "stdio JSON-RPC" --> MCP["MCP server<br/>src/mcp"] --> O
    O --> Shared
    O -. "desktop / MCP via app only" .-> Browser
    PF & LH & CV & MB & ML --> PR
```

**Key design decisions**

- **One engine, four front ends.** The desktop app, web server, CLI and MCP server all call the same `runAudit()`, so results are identical everywhere.
- **Browser audits are pluggable.** The engine receives an optional `BrowserRunner`. The desktop app supplies one built on Electron's Chromium, so no separate Chrome install is needed. The CLI and web server run without it.
- **Every browser test runs in a throw-away session** — a hidden window with an in-memory partition, permissions denied, downloads and pop-ups blocked.
- **Streaming progress.** The web API streams newline-delimited JSON (`progress` events, then the `report`), and the desktop app uses IPC events.
- **Plain types shared everywhere.** `types/report.d.ts` defines `Report`, `Category`, `Check` and friends for every layer, including the UI.

## 🔬 Audit modules in depth

<details>
<summary><b>SEO</b> — <code>src/engine/seo.ts</code>, <code>site.ts</code></summary>

- Parses `robots.txt` (groups, `Allow`/`Disallow`, `*` and `$` wildcards, longest-match rule) and checks the page is crawlable.
- Discovers sitemaps from `robots.txt`, `/sitemap.xml` and `/sitemap_index.xml`, following sitemap indexes.
- Crawls internal pages breadth-first (configurable, default 15) to find duplicate titles and descriptions, broken pages and slow pages.
- On-page checks: title and description length, single H1, heading order, canonical, `noindex` (meta and `X-Robots-Tag`), `lang`, image `alt` (missing, and empty as a notice), word count, Open Graph (length, image URL, size and alt text, og:url against the canonical, type, site name, locale, duplicates), Twitter card type, JSON-LD validity and types, URL hygiene.
</details>

<details>
<summary><b>Hreflang</b> — <code>src/engine/hreflang.ts</code>, <code>iso.ts</code></summary>

- Reads annotations from HTML `<link>` tags, HTTP `Link` headers and sitemap `xhtml:link` entries.
- Validates every code against ISO 639-1 languages, ISO 3166-1 regions, script subtags and common mistakes (`en-UK` → `en-GB`, `jp` → `ja`, underscores).
- Detects conflicts, missing self-reference, missing `x-default`, relative URLs and tags inside `<body>`.
- Fetches each alternate and verifies it returns 200, **links back** (return tag), is self-canonical and declares a matching `<html lang>`.
</details>

<details>
<summary><b>Links</b> — <code>src/engine/links.ts</code></summary>

Checks every unique link (HEAD, falling back to GET), separating internal from external. Reports broken links, redirect chains, links that block bots, placeholder `#` and `javascript:` links, missing accessible text, generic "click here" anchors, `target=_blank` without `noopener`, and insecure `http://` links.
</details>

<details>
<summary><b>Website health & security</b> — <code>src/engine/website.ts</code></summary>

HTTP status and redirect chain, HTTPS and HTTP→HTTPS redirect, TLS certificate expiry and negotiated protocol, HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, clickjacking protection, technology-version leaks, cookie flags, Brotli/gzip, `Cache-Control`, HTTP/3, time to first byte, doctype, charset, HTML size, render-blocking scripts, image dimensions, lazy loading, modern formats, mixed content, form labels and button names.
</details>

<details>
<summary><b>Cloudflare & DNS</b> — <code>src/engine/cloudflare.ts</code></summary>

Detects Cloudflare from `cf-ray`, IP ranges, nameservers and `/cdn-cgi/trace`. Checks crawler challenges, HTML and asset edge caching, whether TLS 1.0/1.1 are still accepted, TLS 1.3, Always Use HTTPS, HSTS, HTTP/3, Brotli/Zstandard, feature fingerprints (Rocket Loader, Email Obfuscation, Turnstile, APO), **origin-IP exposure** through sibling DNS records, DNSSEC, CAA, IPv6 and SPF/DMARC. With a read-only API token it also reviews SSL mode, development mode, security level, Early Hints and more.
</details>

<details>
<summary><b>Core Web Vitals</b> — <code>src/electron/audits/performance.ts</code></summary>

Loads the page in the bundled Chromium and records LCP, FCP, CLS and long tasks (TBT) through `PerformanceObserver`, plus every network response, console errors and a desktop screenshot. It also reads the site's computed brand colours and fonts for themed reports.
</details>

<details>
<summary><b>Lighthouse-style scores</b> — <code>src/electron/audits/lighthouse.ts</code>, <code>src/engine/lighthouse-score.ts</code></summary>

- **Throttling:** mobile uses a Moto G Power profile with slow-4G network (562.5 ms RTT, ~1.4 Mbps) and 4× CPU slowdown; desktop uses 40 ms RTT, 10 Mbps, no CPU slowdown.
- **Speed Index:** computed from screencast frames with the histogram-based visual-progress method.
- **Performance:** each metric is scored on Lighthouse's published log-normal curves and combined with Lighthouse's weights.
- **Accessibility:** runs **axe-core** (WCAG 2.0/2.1/2.2 A and AA plus best practices) inside the page.
- **Best Practices** and **SEO** use live-DOM checks (HTTPS, console errors, deprecated APIs, image aspect ratio and resolution, crawlable links, legible fonts, and more).

This is an independent implementation, so scores are close to Google Lighthouse but not guaranteed identical.
</details>

<details>
<summary><b>Code coverage</b> — <code>src/electron/audits/coverage.ts</code></summary>

Uses the DevTools Protocol's precise block coverage (`Profiler.takePreciseCoverage`) and CSS rule-usage tracking while the page loads and scrolls. Reports unused bytes per file, first-party versus third-party waste and oversized bundles. Code used only after clicks or on other pages counts as unused, so check before deleting.
</details>

<details>
<summary><b>iPhone & iPad</b> — <code>src/electron/audits/mobile.ts</code></summary>

Emulates iPhone 16 Pro (402×874, 3×) or iPad Air with the Safari user agent and touch input. Checks viewport and pinch-zoom, horizontal overflow, 44×44 pt tap targets (Apple Human Interface Guidelines), legible text, inputs under 16 px that trigger iOS auto-zoom, intrusive overlays, safe-area insets, `100vh`, `background-attachment: fixed`, inline autoplay video, apple-touch-icon, theme-color, web app manifest, Smart App Banner and `apple-app-site-association` (Universal Links).
</details>

## 📊 Scoring methodology

- **Check status → value:** `pass` = 1, `warn` = 0.5, `fail` = 0, `info` is not scored.
- **Category score** = weighted average of its checks × 100. Important checks carry more weight (for example, "indexable" weighs 3, "Twitter card" weighs 0.5).
- **Lighthouse-style category** = the average of its four scores.
- **Overall score** = weighted average of category scores: Lighthouse 3, SEO 3, Website 2.5, Performance 2.5, Links 2, Mobile 2, Cloudflare 1.5, Memory 1.5, Coverage 1, Hreflang 1.
- **Colour bands** follow Lighthouse: 90–100 good, 50–89 needs work, 0–49 poor. Every score is printed as a number, so colour is never the only signal.

**Lighthouse performance weights**

| Metric | Weight | Mobile p10 / median | Desktop p10 / median |
|---|---|---|---|
| First Contentful Paint | 10% | 1.8 s / 3.0 s | 0.93 s / 1.6 s |
| Speed Index | 10% | 3.4 s / 5.8 s | 1.3 s / 2.3 s |
| Largest Contentful Paint | 25% | 2.5 s / 4.0 s | 1.2 s / 2.4 s |
| Total Blocking Time | 30% | 200 ms / 600 ms | 150 ms / 350 ms |
| Cumulative Layout Shift | 25% | 0.1 / 0.25 | 0.1 / 0.25 |

## 📄 Reports

Exports: **PDF**, **HTML** and **JSON**. By default reports are styled like the **audited website**: Sightline detects its brand colour (from the live page, CSS variables, buttons or `theme-color`), fonts and logo, adjusts colours for readable contrast, and builds:

1. a branded cover page with the overall score,
2. a summary with every category score and **"Fix these first"**,
3. desktop and iPhone screenshots (plus a live iframe preview in HTML when the site allows framing),
4. every category with its findings, Lighthouse gauges, coverage table and memory chart,
5. the launch-day test plan.

Switch to the neutral house style in **Settings → Report style**.

## ✅ Launch-day test plan

Every audit generates about 40 test cases across SEO, links, security, performance, accessibility, mobile, infrastructure and business-critical flows. Each has an ID, priority (P0–P2), steps, expected result and status.

- **Automated cases** are linked to audit checks and get pass/fail with quoted evidence.
- **Manual cases** cover what software can't confirm: forms and emails, payments in test mode, analytics and consent, keyboard-only use, screen readers, real devices, backups and rollback.
- Update statuses and notes in the app, then export to **Excel/CSV**, **Markdown** or a runnable **Playwright** test suite (TypeScript, with `@axe-core/playwright`).

## 🧠 Memory-leak test and safety

The memory test uses the website like a visitor, many times in a row, and measures memory after forced garbage collection each round. A page that leaks gets slower the longer it's used and eventually crashes the tab — especially on phones.

**Automatic mode (default):** scroll, resize, open and close menus and accordions, press Escape, and — when in-app navigation is detected — visit up to three internal pages and come back.

**Your own steps:** click, go to an in-app page, go back, type, press a key, scroll and wait, using CSS selectors.

**Safety, enforced in code**

- A confirmation screen lists exactly what will happen, what never will, and an estimate of the traffic. Nothing runs until you confirm you own the site or have permission. The desktop app's main process enforces this too.
- Never clicks controls inside forms, or anything labelled buy, pay, delete, submit, log out and similar; never follows links to other websites; blocks Enter inside forms.
- Runs in a private, empty session: no logins or cookies, downloads and pop-ups blocked, camera/microphone/location denied.
- Risky custom steps are flagged before you run them.
- Through MCP, AI apps must pass `i_have_permission: true` after asking you.

## 🔑 Exposed-secrets scanner

Sightline Secrets looks for API keys, tokens, passwords and private keys where other people can read them. It is written for Sightline under MIT, with no code from other scanners; the patterns follow each provider's published key format.

- **Websites:** the page, every same-site script, **public source maps with the original source they embed**, and files often published by mistake (`/.env`, `/.git/config`, `/.npmrc`, backups …).
- **Folders and Git history:** every commit on every branch, so a key that was committed and later deleted is still found, with commit, author, file and line.
- **51 detectors:** AWS, Google Cloud, Azure, GitHub, GitLab, npm, Stripe, OpenAI, Anthropic, Slack, SendGrid, Supabase `service_role`, database URLs, private keys and more. Keys hidden with base64, URL or unicode encoding are found too.
- **Masked results:** reports show `sk_l…9fQ2`, never the full value.
- **Optional verification for your own site or code:** one read-only "who am I" request per key tells you whether it is still live (23 providers). Off by default, requires confirmation, never in the web version.

```text
sightline secrets https://your-site.com
sightline secrets ./my-project --fail-on-found
```

Full details: [docs/secrets-scanner.md](docs/secrets-scanner.md).

## 🤖 AI apps (MCP server)

Sightline implements the **Model Context Protocol**, so MCP-compatible AI assistants and code editors (for example Cursor and VS Code) can run audits on request.

**Setup:** open **Settings → Connect AI apps** in the desktop app and copy the snippet into your AI app's MCP configuration:

```json
{
  "mcpServers": {
    "sightline": {
      "command": "/Applications/Sightline.app/Contents/MacOS/Sightline",
      "args": ["--mcp"]
    }
  }
}
```

Without the desktop app, `node out/mcp/stdio.js` runs the seven server-side checks (SEO, hreflang, links, Cloudflare, Cloudflare security, secrets and website security) and the tools for test plans, share pictures and feedback.

VS Code reads a different shape from `.vscode/mcp.json`: use `"servers"` instead of `"mcpServers"` and add `"type": "stdio"` to the server entry.

| Tool | What it does |
|---|---|
| `audit_website` | Full audit with selectable modules; returns a scored Markdown report |
| `generate_test_cases` | Launch-day test plan as Markdown, CSV or Playwright |
| `check_lighthouse` | Lighthouse-style scores (mobile or desktop) |
| `check_seo` | SEO audit |
| `check_links` | Broken link check |
| `check_hreflang` | Hreflang validation |
| `check_security` | Website health and security headers |
| `check_cloudflare` | Cloudflare and DNS review |
| `check_cloudflare_security` | Security headers, email spoofing, subdomain takeover, exposed origins, WAF settings |
| `check_secrets` | Leaked keys on a website, in a folder or in Git history (`verify` requires `i_have_permission`) |
| `check_performance` | Core Web Vitals |
| `check_coverage` | Unused JavaScript and CSS |
| `make_og_image` | Share picture (Open Graph image) from a title or a page address. Guide: [docs/share-pictures.md](docs/share-pictures.md) |
| `send_feedback` | Prepares a GitHub issue about Sightline for you to read and post. It sends nothing itself |
| `check_mobile_ios` | iPhone/iPad Safari audit |
| `check_memory_leaks` | Memory-leak test (requires `i_have_permission`) |

Example prompts: *"Audit example.com and tell me what to fix first"*, *"Generate a launch-day test plan for example.com as CSV"*, *"Check example.com for memory leaks"*.

## ⌨️ Command-line interface

```text
sightline <url> [options]
sightline secrets <url | folder | repository | git-url> [--fail-on-found] [--json <file>] [--verify --i-own-this]

  --modules <list>     seo,hreflang,links,website,cloudflare,security,secrets  (default: all)
  --pages <n>          Pages to crawl for site-wide SEO checks (default 15)
  --links <n>          Maximum links to status-check (default 150)
  --json <file>        Full report as JSON
  --html <file>        Standalone HTML report (styled like the audited site)
  --test-cases <file>  Test plan: .csv (Excel), .md, or .spec.ts (Playwright)
  --fail-under <n>     Exit with code 1 when the overall score is below n
  --quiet              Only print the final score

sightline unused [folder]   Code that is written but never used (TypeScript, JavaScript, Rust, Java, CSS).
                            Writes sightline-unused.log. Guide: docs/unused-code/README.md

sightline blood [folder]    Known vulnerabilities in Blood language projects (experimental). Guide: docs/blood.md

sightline og "<title>" | <page address> [--out <file>]
                            Makes a share picture. "sightline og --help" lists everything. Guide: docs/share-pictures.md

sightline amazon <product link | ASIN> [--marketplace <de>] [--json <file>]
                            What to improve on an Amazon listing. Needs APIFY_TOKEN. Guide: docs/amazon.md

sightline feedback "<message>" [--kind bug|wrong|idea|question]
                            Fills in a GitHub issue for you to read and post. It sends nothing itself.
```

**GitHub Actions example**

```yaml
- uses: actions/setup-node@v4
  with: { node-version: 22 }
- run: npx -y @zubair-hussain/sightline https://your-site.com --fail-under 80 --html report.html
```

## 🌐 Web version and HTTP API

The website is a **Next.js (App Router)** app in `web/`. The landing page is pre-rendered to static HTML with full SEO metadata, Open Graph cards and `SoftwareApplication` + `FAQPage` structured data. The API routes call the shared audit engine directly, and `/app` serves the same UI as the desktop app, wired to the API through a web bridge.

```bash
npm run web          # dev server on http://localhost:3000
npm run web:build    # production build
```

| Route | Purpose |
|---|---|
| `GET /` | Landing page with OS-aware download buttons |
| `GET /app` | The Sightline UI in the browser |
| `GET /robots.txt` · `/sitemap.xml` · `/llms.txt` | Search-engine and AI-assistant discovery |
| `POST /api/audit` | `{ "url": "...", "modules": [...] }` → NDJSON stream of `progress` events, then `report` |
| `POST /api/report-html` | `{ report, theme, target }` → standalone HTML report |
| `POST /api/testcases` | `{ report, cases, format }` → CSV, Markdown or Playwright file |
| `GET /api/config` | Version and installer availability |
| `GET /download/:platform` | `windows`, `mac`, `linux`, `linux-deb`, `linux-rpm` |
| `GET /healthz` | Health check |

On your own server these routes are open unless you set `SIGHTLINE_ORIGIN_SECRET`. On sightaud.com they answer only its own pages and signed requests; see [deploy/README.md](deploy/README.md#the-imam-lock).

## 🔒 Security and privacy model

| Risk | Protection |
|---|---|
| **SSRF** (public server fetching internal addresses) | Every request and redirect hop resolves DNS and rejects loopback, private, link-local, CGNAT, cloud-metadata and reserved ranges, internal hostnames and unusual ports |
| **Audited content injecting code** | The UI renders site text as text nodes only; reports escape all values; PDF rendering runs with JavaScript disabled |
| **Browser tests touching accounts** | In-memory session per test, no cookies, permissions denied, downloads and pop-ups blocked |
| **Abuse of the public server** | Per-IP hourly rate limit and a concurrency cap |
| **Secrets** | The Cloudflare token is stored encrypted with the OS keychain (`safeStorage`) and never written in plain text |
| **Clickjacking and sniffing** | The website sends `X-Frame-Options: DENY`, HSTS, `nosniff`, a strict referrer policy and hides `X-Powered-By` |

Desktop audits run entirely on your computer. The web version fetches the audited page from the server and does not store reports — history stays in your browser. Report vulnerabilities privately via [SECURITY.md](SECURITY.md).

## 🚢 Deployment

Sightline is run with **GitOps**: `main` describes what should be running, and workflows make it so.

| What | How it follows `main` |
|---|---|
| **Desktop installers** | Raise `version` in `package.json`, describe it in `CHANGELOG.md` and merge. **Build & release installers** builds Windows, macOS and Linux, opens the Mac app on a Mac, and publishes the release |
| **Mac app** | Every pull request that changes the app is opened on Apple Silicon and Intel Macs, audits a page there, and goes through all themes and layouts |
| **Website and servers** | Each merge deploys the parts that changed. **GitOps check** compares every server with `main` every 3 hours, deploys the ones that are behind and keeps one issue open while something is wrong |

The servers are listed in [`deploy/gitops/check.ts`](deploy/gitops/check.ts). `node deploy/gitops/check.ts` prints the same table on your computer and changes nothing.

**Website / web app**

| Option | How |
|---|---|
| **Cloudflare frontend + custom router** (recommended) | Cloudflare serves the frontend and routes API requests to identical Vercel, Render and Netlify replicas. Includes shared audit limits, capacity limits, streaming and health probes. Follow the [deployment guide](deploy/README.md). |
| Vercel alone | Import the repo, set **Root Directory** to `web`, keep "Include files outside the root directory" on, and set `NEXT_PUBLIC_SITE_URL`. Audits run as Node.js functions (60 s declared duration) |
| Docker | `docker run -p 8080:8080 ghcr.io/zubair-hussain/sightline:latest` (Next.js standalone image built by the **Website Docker image** workflow) |
| Render API replica | `render.yaml` enables API-only mode and `/healthz`; enter the shared origin secret. Free services share 750 hours a month, so mark this replica `"standby": true` in the router. |
| Netlify API replica | `netlify.toml` deploys the same Next.js API from `web`; configure the shared origin secret. |
| Any VPS / Fly.io / Railway | Use the `Dockerfile`, expose port 8080, set `SIGHTLINE_TRUST_PROXY=1` behind a proxy |

> The custom router uses a Durable Object for shared rate limits and capacity tracking. Origin-only deployments retain per-instance limits. Scheduled probes check readiness every five minutes; they do not guarantee Render uptime. See [deployment details and limits](deploy/README.md).

## 🧩 Configuration reference

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Public URL of the website (canonical links, sitemap, social cards) — set at build time |
| `PORT` | `3000` (Docker: `8080`) | Web server port |
| `SIGHTLINE_RELEASES_URL` | this repo's latest release | Where download buttons point |
| `SIGHTLINE_RATE_PER_HOUR` | `20` | Web audits per IP per hour |
| `SIGHTLINE_MAX_CONCURRENT` | `3` | Simultaneous web audits per instance |
| `SIGHTLINE_MAX_PAGES` · `SIGHTLINE_MAX_LINKS` | `6` · `60` | Crawl and link-check limits on the website |
| `SIGHTLINE_TRUST_PROXY` | auto on Vercel | Use `X-Forwarded-For` for client IPs behind a proxy |
| `SIGHTLINE_API_ONLY` | `0` | Set `1` on API replicas to reject frontend routes and require the router secret |
| `SIGHTLINE_ORIGIN_SECRET` | unset | Key that signs every request from the router (its `ORIGIN_SECRET`) to the API replicas; never expose in client code |
| `GEMINI_API_KEY` | — | CLI/MCP: your own Google key for `sightline og --ai` (Google bills you) |
| `CLOUDFLARE_API_TOKEN` | — | CLI/MCP: read-only token for zone-settings review |

Desktop settings (language, appearance, report style, crawl and link limits, Lighthouse device, iPhone/iPad, memory steps, allowed sites, Cloudflare token) are in the app's **Settings**.

## 📁 Project structure

```text
src/
  engine/            Audit engine shared by every front end
    index.ts         Orchestrator: modules, timeouts, overall score, brand, test plan
    seo.ts site.ts   SEO audit, robots.txt, sitemaps, crawler
    hreflang.ts iso.ts   Hreflang validation
    links.ts         Broken link checker
    website.ts       HTTPS, TLS, headers, page health
    cloudflare.ts    Cloudflare & DNS
    brand.ts         Brand colour, font and logo detection
    lighthouse-score.ts  Lighthouse scoring curves and Speed Index
    testcases.ts     Launch-day test plan and exports
    report-html.ts   PDF/HTML report
    public-guard.ts  SSRF protection and rate limiting for public servers
  electron/          Desktop app, sandboxed probe, browser audits, theme tour
  og/                Share pictures: the small model, the drawing and the edits
  tools/             Icons, icon check, privacy PDF, Blood advisories
  mcp/               MCP server
  cli/               Command-line interface
renderer/            UI (HTML, CSS, TypeScript)
  layouts.css        The 13 layouts; the theme colours are in styles.css
web/                 Website, browser app and HTTP API (Next.js App Router)
  app/               Landing page, layout/metadata, robots, sitemap, API and download routes
  components/        Client components: hero form, OS-aware downloads, MCP snippet
  lib/               Page content and server helpers (guard, rate limit, limits)
  scripts/           Copies the shared UI into public/app at build time
types/               Shared types
deploy/              Cloudflare router, server guide and GitOps checks
weekly/              Weekly report backend
search-lab/          Search Lab (search-lab.sightaud.com)
.github/workflows/   CI, CodeQL, Docker, releases, Mac test, icon check, GitOps
```

## 🧰 Tech stack

TypeScript (strict) · Electron · Next.js 15 (App Router) + React 19 for the website · Chrome DevTools Protocol · Node.js · cheerio · axe-core · Model Context Protocol · Docker · GitHub Actions. The app UI itself uses no framework: it is plain TypeScript with an Apple-inspired design system, light and dark modes, 13 themes and 13 layouts on the Mac, and 100 languages on Mac and Linux.

## ⚖️ How Sightline compares

| Need | Usual tool | Sightline |
|---|---|---|
| Lighthouse scores | Lighthouse / PageSpeed Insights | ✅ Lighthouse-style scores with the same curves and axe-core |
| Site SEO crawl | Desktop SEO crawlers | ✅ Focused crawl with duplicate and status checks |
| Hreflang return tags | Dedicated hreflang checkers | ✅ Built in |
| Memory leaks | DevTools heap snapshots by hand | ✅ Automated, with safety rules |
| Unused JS/CSS | DevTools Coverage tab | ✅ Built in, per file |
| iOS Safari issues | A real iPhone | ✅ Emulation plus iOS-specific checks (real-device check still recommended) |
| Cloudflare review | Cloudflare dashboard | ✅ External checks plus optional API review |
| Client report | Manual slides | ✅ Branded PDF with test plan |
| AI assistant integration | — | ✅ MCP server |

Sightline is not a replacement for deep enterprise crawls of very large sites or for testing on real devices; it is designed to catch launch blockers fast.

## ❓ FAQ

**Is Sightline free?** Yes — MIT-licensed, no account. The public web version has a fair-use hourly limit.

**Do I need to code?** No. Type a website address and press Audit; every finding explains itself.

**Does it work on a MacBook?** Yes, natively on Apple Silicon and Intel with macOS 11 or later. For the first start, see [Download](#-download).

**Why do some audits need the desktop app?** Performance, Lighthouse-style, coverage, iPhone and memory tests must load the page in a real browser engine, which the desktop app bundles.

**Are the scores identical to Google Lighthouse?** They use Lighthouse's published scoring curves and the same accessibility engine, but it is an independent implementation, so expect close — not identical — numbers.

**Can it audit localhost, staging or pages behind a login?** Localhost and staging: yes, in the desktop app. Logged-in pages are on the [roadmap](https://github.com/Zubair-hussain/Sightline/issues/6).

**Will the memory test buy something or submit a form?** No — see [Memory-leak test and safety](#-memory-leak-test-and-safety).

## 🗺 Roadmap

- [Batch audits from a sitemap or URL list](https://github.com/Zubair-hussain/Sightline/issues/1)
- [Translated audit findings](https://github.com/Zubair-hussain/Sightline/issues/2)
- [Code-signed installers](https://github.com/Zubair-hussain/Sightline/issues/3)
- [Scheduled audits and score history](https://github.com/Zubair-hussain/Sightline/issues/4)
- [Optional Google Lighthouse engine](https://github.com/Zubair-hussain/Sightline/issues/5)
- [Audits behind a login](https://github.com/Zubair-hussain/Sightline/issues/6)

Ideas welcome in [Discussions](https://github.com/Zubair-hussain/Sightline/discussions).

## 🐛 Report a problem

Start with the **[issue index](docs/ISSUES.md)**: it lists which form to use, how issues are labelled, and the problems we already know about with their workarounds.

- npm package: [📦 npm package problem](https://github.com/Zubair-hussain/Sightline/issues/new?template=npm_package.yml) · [open npm issues](https://github.com/Zubair-hussain/Sightline/issues?q=is%3Aissue+is%3Aopen+label%3Anpm-package)
- Desktop app, web app or free tools: [🐞 Bug report](https://github.com/Zubair-hussain/Sightline/issues/new?template=bug_report.yml)
- A result that looks wrong: [Wrong result](https://github.com/Zubair-hussain/Sightline/issues/new?template=wrong_result.yml)
- Security problems: [report privately](https://github.com/Zubair-hussain/Sightline/security/advisories/new)

## 🤝 Contributing

Contributions of all sizes are welcome — new checks, fixes, translations and docs. Start with [CONTRIBUTING.md](CONTRIBUTING.md), look for [`good first issue`](https://github.com/Zubair-hussain/Sightline/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22), and follow the [Code of Conduct](CODE_OF_CONDUCT.md).

If Sightline saved you time, **⭐ star the repository** so others can find it.

## License

[MIT](LICENSE) © Zubair Hussain.

Lighthouse is a trademark of Google LLC. Sightline is an independent project and is not affiliated with or endorsed by Google, Apple or Cloudflare.
