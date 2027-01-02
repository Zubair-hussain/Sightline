# Architecture

## One engine, four front ends

```mermaid
flowchart LR
  CLI["CLI<br/>src/cli"] --> E
  MCP["MCP server<br/>src/mcp"] --> E
  WEB["Website and API<br/>web/"] --> E
  APP["Desktop app<br/>src/electron"] --> E
  E["Audit engine<br/>src/engine"] --> R["SL.Report<br/>types/report.d.ts"]
  APP -. BrowserRunner .-> B["Browser audits<br/>src/electron/audits"]
  B --> E
```

## One audit

```mermaid
sequenceDiagram
  participant C as Caller
  participant E as runAudit
  participant S as Website
  C->>E: url, modules
  E->>S: page, robots.txt, sitemap
  E->>S: crawl, links, TLS, DNS
  E->>E: score each module, build test cases
  E-->>C: SL.Report
```

## Calling from another language

```mermaid
flowchart LR
  P["Python, Java, Go, ..."] -->|child process| N["npx @zubair-hussain/sightline"]
  N --> J["report.json and exit code"]
  J --> P
  P -->|HTTP POST /api/audit| O["Your own Sightline server"]
```

## How these pages are made

```mermaid
flowchart LR
  T["topics.ts<br/>50 tasks"] --> G["details/index.ts"]
  L["languages.ts<br/>20 languages"] --> G
  G --> D["docs/details/*.md"]
  G --> CLI["sightline details"]
  G --> M["MCP get_details"]
  G --> W["/package/details"]
```

## Logo and packaged apps

```mermaid
flowchart LR
  L["logo/logo.svg"] -->|npm run icon| C["Copies in build/, renderer/<br/>and web/public/"]
  C -->|electron-builder| P["Windows, macOS and<br/>Linux packages"]
  C --> K["check-icons.ts"]
  P --> K
  K -->|wrong icon| X["Workflow fails"]
```

`src/tools/check-icons.ts` compares pictures, not file names: a default Electron icon fails even when the build succeeds. `icons.yml` runs it on pull requests and `release.yml` before a release.

## Contract for programs

- Exit code: `0` passed, `1` below `--fail-under` or something found with `--fail-on-found`, `2` could not run.
- `--json <file>`: `score` (number or null) and `categories.<key>.checks[]` with `id`, `title`, `status` (`pass`, `warn`, `fail`, `info`), `detail`, `fix`, `items`.
- CLI modules: `seo`, `hreflang`, `links`, `website`, `cloudflare`, `security` by default; `secrets` only when named.
- Browser audits (performance, Lighthouse-style, coverage, iPhone, memory) run only in the desktop app.
