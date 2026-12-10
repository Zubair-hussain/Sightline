# TypeScript and JavaScript

Files read: `.ts` `.tsx` `.mts` `.cts` `.js` `.jsx` `.mjs` `.cjs`.

## What is checked

| Found | Example |
| --- | --- |
| Functions | `function parse() {}`, `export async function load() {}` |
| Arrow and function constants | `const format = (x) => x`, `const run = function () {}` |
| Classes | `class Cache {}` |
| Interfaces, types, enums (TypeScript) | `interface Options {}`, `type Id = string`, `enum Mode {}` |
| Top-level constants | `const LIMIT = 10` (no indentation) |

Variables inside a function are left to your compiler.

## Run it

```bash
npx @zubair-hussain/sightline unused ./src
```

For an app, scan the whole project so a function used from another folder is seen:

```bash
npx @zubair-hussain/sightline unused . --ignore .next,storybook-static
```

## Never reported

* `export default ...`: loaded by file path, not by name.
* Next.js route files: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `metadata`, `generateMetadata`, `generateStaticParams`, `dynamic`, `dynamicParams`, `revalidate`, `maxDuration`, `runtime`, `config`, `middleware`.
* Anything with `// sightline-ignore-unused` on or above its line.

## Typical result

```ts
// utils.ts
export function slugify(s: string) { /* used in pages/blog.tsx */ }
export function oldSlug(s: string) { /* nobody calls it  -> reported [exported] */ }
```

`oldSlug` is reported as exported, so confirm no other repository imports it, then delete it.

## Tips

* A function used only in a test counts as used. To find code that only tests touch, scan with `--ignore test,tests,__tests__`.
* Re-exports (`export { x } from './x'`) count as a use. If a barrel file keeps dead code alive, remove it from the barrel first and scan again.
* Run it in CI with `--fail-on-found --skip-exported` to stop new dead code from landing.
