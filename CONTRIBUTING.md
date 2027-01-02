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
npm test
```

## Project layout

| Folder | What lives there |
|---|---|
| `src/engine/` | Audit modules shared by the app, CLI, website and MCP (SEO, hreflang, links, website, Cloudflare, brand, test cases, Lighthouse scoring) |
| `src/electron/` | Desktop app + browser-driven audits (performance, Lighthouse, coverage, iPhone, memory) |
| `src/og/` | Share pictures (Open Graph images): the small model, the drawing and the edits |
| `web/` | Website, browser app and audit API (Next.js) |
| `src/mcp/` | MCP server for AI apps |
| `renderer/` | The UI (HTML/CSS + `renderer/src/*.ts`). Theme colours are in `styles.css`, layouts in `layouts.css` |
| `test/` | Tests (`npm test`) |
| `deploy/` · `weekly/` · `search-lab/` | Router and GitOps checks, weekly report backend, Search Lab |
| `types/` | Shared types |

## Adding an audit check

1. Find the module in `src/engine/` (or `src/electron/audits/` for browser checks).
2. Push a `check(id, title, status, detail, { fix, items, weight })` — always include a plain-language `fix`.
3. If it matters for launch, link it to a test case in `src/engine/testcases.ts`.
4. Test it: `electron . --smoke=https://example.com --out=./smoke` drives the real UI and writes screenshots + reports.

## Translations

The app is in 100 languages. The 14 main ones are in `renderer/src/i18n.ts` and the other `i18n-*.ts` files next to it. The other 86 have the everyday texts only, one line per language in `renderer/src/i18n-world.ts`. The words for the themes and the picture maker are in `i18n-themes.ts` and `i18n-maker.ts`. Native speakers improving a language are very welcome.

## Changing the look of the app

`npm run build`, then `npx electron . --theme-tour --out=./tour` opens every theme, layout and language that your system has, reports text that is cut off or covered, and saves pictures. Only a Mac has all the themes and layouts. Every pull request that touches the app runs the same tour on Apple Silicon and Intel Macs, and packages the app for Windows, Mac and Linux to check its icon.

## Releasing

Raise `version` in `package.json` and add a `## <version>` section to `CHANGELOG.md`. Merging that to `main` builds the installers, tests the Mac app and publishes the release. The npm package is published separately.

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
- `npm run typecheck` and `npm test` must pass.
- Be kind — see the [Code of Conduct](CODE_OF_CONDUCT.md).
