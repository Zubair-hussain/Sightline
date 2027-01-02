# Sightline from Perl

Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

54 tasks:

## Start

- [Run your first audit](quick-audit.md)
- [Print only the score](quiet-score.md)
- [Crawl more pages](crawl-more-pages.md)
- [Check more links](check-more-links.md)

## Localhost

- [Check your site on localhost](localhost-check.md)
- [Compare localhost with your public address](localhost-site.md)
- [Save the localhost check as JSON](localhost-json.md)
- [Stop a deploy when a localhost check fails](localhost-ci.md)

## Reports

- [Save an HTML report](html-report.md)
- [Save a JSON report](json-report.md)
- [Save HTML and JSON together](html-and-json.md)
- [Export test cases as CSV](test-cases-csv.md)
- [Export test cases as Markdown](test-cases-markdown.md)
- [Export Playwright tests](test-cases-playwright.md)
- [Fail a build on a low score](fail-under.md)

## Audit modules

- [Audit only: SEO](module-seo.md)
- [Audit only: Hreflang](module-hreflang.md)
- [Audit only: Links](module-links.md)
- [Audit only: Website health](module-website.md)
- [Audit only: Cloudflare and DNS](module-cloudflare.md)
- [Audit only: Cloudflare security](module-security.md)
- [Audit only: Exposed secrets](module-secrets.md)

## Secrets

- [Scan a website for secrets](secrets-website.md)
- [Scan a folder for secrets](secrets-folder.md)
- [Scan a Git URL for secrets](secrets-git-url.md)
- [Scan current files only](secrets-current-files.md)
- [Fail a build when a secret is found](secrets-ci.md)
- [Save secret findings as JSON](secrets-json.md)
- [Check whether found keys still work](secrets-verify.md)

## Unused code

- [Find unused code](unused.md)
- [Choose the log file](unused-log.md)
- [Save unused code as JSON](unused-json.md)
- [Ignore folders](unused-ignore.md)
- [Skip exported names](unused-skip-exported.md)
- [Fail a build on unused code](unused-ci.md)

## Amazon

- [Audit an Amazon listing](amazon-listing.md)
- [Audit a listing on another marketplace](amazon-marketplace.md)
- [Save an Amazon audit as JSON](amazon-json.md)

## Findings

- [Read the failed checks](read-failures.md)
- [Read the warnings](read-warnings.md)
- [Read failed checks: SEO](seo-failures.md)
- [Read failed checks: Hreflang](hreflang-failures.md)
- [Read failed checks: Links](links-failures.md)
- [Read failed checks: Website health](website-failures.md)
- [Read failed checks: Cloudflare and DNS](cloudflare-failures.md)
- [Read failed checks: Cloudflare security](security-failures.md)
- [Read failed checks: Exposed secrets](secrets-failures.md)

## Many sites

- [Audit several sites](many-sites.md)
- [Gate several sites](many-sites-gate.md)

## HTTP API

- [Call your own server: every server audit](api-all.md)
- [Call your own server: SEO](api-seo.md)
- [Call your own server: links](api-links.md)
- [Call your own server: website health](api-website.md)
- [Call your own server: security](api-security.md)
