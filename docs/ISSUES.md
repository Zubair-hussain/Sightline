# Issue index

Found something wrong in Sightline? Start here. This page lists where to report each kind of problem, how issues are labelled, and the problems we already know about.

> **The npm package is a new release.** `@zubair-hussain/sightline` may not work correctly on every system or site yet. If you see the same problem as an issue below, add a 👍 and your details to that issue rather than opening a new one. If it is not listed, please [tell us](#report-a-problem).

## Report a problem

| What went wrong | Where to report it |
|---|---|
| The npm package fails to install, crashes, or gives a wrong result | [📦 npm package problem](https://github.com/Zubair-hussain/Sightline/issues/new?template=npm_package.yml) |
| The desktop app, web app or a free tool is broken | [🐞 Bug report](https://github.com/Zubair-hussain/Sightline/issues/new?template=bug_report.yml) |
| An audit flags something that is fine, or misses a real problem | [Wrong result](https://github.com/Zubair-hussain/Sightline/issues/new?template=wrong_result.yml) |
| You want a new check or feature | [Feature request](https://github.com/Zubair-hussain/Sightline/issues/new?template=feature_request.yml) |
| A security vulnerability | [Report it privately](https://github.com/Zubair-hussain/Sightline/security/advisories/new), never in a public issue |
| A question about how to use it | [GitHub Discussions](https://github.com/Zubair-hussain/Sightline/discussions) |

A good report has the exact command, the error output, your package version (the first line of `npx @zubair-hussain/sightline --help`), your Node.js version (`node --version`) and your operating system. Remove private addresses and tokens before you post.

## Browse issues by label

| Label | What it covers |
|---|---|
| [`npm-package`](https://github.com/Zubair-hussain/Sightline/issues?q=is%3Aissue+label%3Anpm-package) | The command line and MCP server installed from npm |
| [`bug`](https://github.com/Zubair-hussain/Sightline/issues?q=is%3Aissue+is%3Aopen+label%3Abug) | Something is broken |
| [`accuracy`](https://github.com/Zubair-hussain/Sightline/issues?q=is%3Aissue+is%3Aopen+label%3Aaccuracy) | A check gives a wrong or misleading result |
| [`enhancement`](https://github.com/Zubair-hussain/Sightline/issues?q=is%3Aissue+is%3Aopen+label%3Aenhancement) | New checks and features |
| [`documentation`](https://github.com/Zubair-hussain/Sightline/issues?q=is%3Aissue+is%3Aopen+label%3Adocumentation) | Missing or unclear docs |
| [`good first issue`](https://github.com/Zubair-hussain/Sightline/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) | A good place to start contributing |

## Known problems and limits

These are known. You do not need to report them, but a 👍 on a linked issue tells us what to fix first.

### npm package

| Problem | Why | Workaround |
|---|---|---|
| Performance, Lighthouse, iPhone, memory-leak and code coverage audits are missing | They need a browser engine, which the npm package does not include | Use the [desktop app](https://sightaud.com/#download). The MCP server runs them when the desktop app is installed. |
| `npx` fails with a syntax or engine error | Node.js older than 20 | Install Node.js 20 or newer and check with `node --version` |
| Cloudflare zone settings are not reviewed | The review needs an API token | Set `CLOUDFLARE_API_TOKEN` to a read-only token |
| An audit stops with HTTP 403 or 429 | The site's firewall or bot protection blocks the request | Audit a site you control, or allow the request in your firewall |
| Content added by JavaScript is reported as missing | The package reads the raw HTML, like most crawlers do | Render the main content on the server. This is often a real SEO problem too. |
| `--verify` refuses to run | Asking providers whether a key works is only allowed for your own site or code | Add `--i-own-this` when you own the target |
| `sightline og` or `sightline blood` is not recognised | They are new in 1.3.0, and npm can still have an older version | Check with `npm view @zubair-hussain/sightline version`. Until it says 1.3.0, run the command [from source](../README.md#-quick-start) |

### Desktop app

| Problem | Why | What to do |
|---|---|---|
| macOS or Windows warns the first time you open the app | The app has no paid certificate yet | See [Download](../README.md#-download). On a Mac: System Settings → Privacy & Security → **Open Anyway** |
| The app is in English only on Windows | The other languages are for Mac, Linux and phones since 1.3.0 | Use [the web app](https://sightaud.com/app) on a phone, Mac or Linux computer |
| The themes, layouts or the share picture maker are missing | Themes and layouts are for the Mac; the picture maker is for Mac and Linux | On Windows, make share pictures at [sightaud.com/tools/og-checker](https://sightaud.com/tools/og-checker) |

### Unused code finder

| Problem | Why | Workaround |
|---|---|---|
| Something used through a built-up name (for example `obj['get' + name]`) is reported as unused | The finder matches names as written in the source | Add a `sightline-ignore-unused` comment above it |
| Something that is unused is not reported | Any other appearance of the name, even in a string, counts as a use | Search for the name by hand if you are unsure |

See [docs/unused-code](unused-code/README.md) for the full rules for each language.

### AI slop content check

The check estimates the risk that a page looks low-value. It does **not** detect who or what wrote the page. A high score on a genuinely helpful page is possible: open a [Wrong result](https://github.com/Zubair-hussain/Sightline/issues/new?template=wrong_result.yml) issue with the address and we will tune it.

## Fix one yourself

Every fix is welcome. Read [CONTRIBUTING.md](../CONTRIBUTING.md), say on the issue that you are working on it, and open a pull request that links it.
