# Contributing to Sightline

Thanks for helping make website audits better! All code is **TypeScript**.

## Get started

```bash
git clone https://github.com/Zubair-hussain/Sightline.git
cd Sightline
npm install
npm start          # desktop app
npm run web        # website + web app (Next.js) on http://localhost:3000
npm run typecheck
```

## Project layout

| Folder | What lives there |
|---|---|
| `src/engine/` | Audit modules shared by the app, CLI, website and MCP (SEO, hreflang, links, website, Cloudflare, brand, test cases, Lighthouse scoring) |
| `src/electron/` | Desktop app + browser-driven audits (performance, Lighthouse, coverage, iPhone, memory) |
| `web/` | Website, browser app and audit API (Next.js) |
| `src/mcp/` | MCP server for AI apps |
| `renderer/` | The UI (HTML/CSS + `renderer/src/*.ts`) |
| `types/` | Shared types |

## Adding an audit check

1. Find the module in `src/engine/` (or `src/electron/audits/` for browser checks).
2. Push a `check(id, title, status, detail, { fix, items, weight })` — always include a plain-language `fix`.
3. If it matters for launch, link it to a test case in `src/engine/testcases.ts`.
4. Test it: `electron . --smoke=https://example.com --out=./smoke` drives the real UI and writes screenshots + reports.

## Translations

UI strings live in `renderer/src/i18n.ts` and `renderer/src/i18n-more.ts`. Native speakers improving a language are very welcome.

## Logo and app icons

`logo/logo.svg` is the only file to edit. The app, the website and the installers use copies of it.

```bash
npm run icon                  # writes every copy from logo/logo.svg
npm run check:icons           # checks that the copies match
npm run dist:win              # or dist:mac, dist:linux: packages the app into dist/
npm run check:icons -- dist   # also checks the icon inside each packaged app
```

Package and check on the system you build for: the Windows check reads `.exe` files, the macOS check the `.app`, and the Linux check the `.deb`, `.AppImage` and `.rpm`.

On GitHub, **Package apps and check icons** (`.github/workflows/icons.yml`) does this on all three systems when a pull request changes the logo, the packaging settings or the packages in `package.json`. It publishes nothing; the packaged apps stay on the run's page for 7 days.

## How changes land on `main`

`main` is protected by a repository ruleset:

- **No direct pushes, force pushes or branch deletion** — every change goes through a pull request.
- **Required checks:** build & test on Ubuntu, Windows and macOS, the Next.js website job and CodeQL must pass, on a branch that is up to date with `main`.
- **All review conversations must be resolved** before merging.
- **Linear history:** pull requests are merged with *squash* or *rebase* (no merge commits); the branch is deleted automatically afterwards.
- **Release tags** (`v*`) cannot be moved or deleted once published.

```bash
git switch -c fix/short-description
# …make changes…
git push -u origin fix/short-description
gh pr create --fill
```

## Pull requests

- One topic per PR, with a clear description and screenshots for UI changes.
- `npm run typecheck` must pass.
- Be kind — see the [Code of Conduct](CODE_OF_CONDUCT.md).
