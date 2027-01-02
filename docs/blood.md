# Blood audit (experimental)

[Blood](https://blood-lang.org) is a new programming language, first released on 22 December 2026. It is pre-alpha, and its project had published 44 security advisories by 2 January 2027. This audit finds projects and websites that those advisories may affect. It is an experiment and can change.

## Check a project

```
sightline blood ./my-project
sightline blood ./my-project --json blood.json --fail-on-found
```

It reads `package.blood`, `workspace.blood`, `package.lock` and the source files. Nothing leaves your computer.

| Check | What it looks at |
|---|---|
| Blood version is pinned | `toolchain: "X.Y.Z"`, or the release in `package.lock` |
| Known vulnerabilities | Advisories for that version. One about a package, such as `sql`, counts only if the project lists that package |
| Audited cryptography | `crypto.Unaudited` and `tls.Unaudited` outside tests |
| Native code | Projects that set `allow_ffi: true` (information only) |

## Check a website

The Cloudflare security audit adds a note when a site's server sends `Server: blood`. The note does not change the score: the version cannot be seen from outside, so it does not mean the site is vulnerable. Some Blood servers do not send the header, and a proxy such as Cloudflare replaces it, so no note does not mean "not Blood".

## Limits

- The advisory list is a copy with a date. Newer advisories are not in it. Refresh it with `npx tsc -p tsconfig.json && node out/tools/make-blood-advisories.js`.
- It compares versions. It does not look for new bugs in Blood code.
