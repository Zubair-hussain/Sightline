# Unused code finder

Finds code that was written but is never used: functions, classes, types, constants, methods and CSS rules. It is built for the code an AI assistant adds "just in case" and nobody calls.

It reads **TypeScript, JavaScript, Rust, Java and CSS (also SCSS and Less)** in one pass and writes a log with the file and line of every unused item.

## Run it

No clone needed once the package is published:

```bash
npx @zubair-hussain/sightline unused ./my-project
```

From a clone of this repository:

```bash
npm run build
node out/cli/sightline.js unused ./my-project
```

You get a short list on screen and the full list in `sightline-unused.log` in the folder you ran it from.

## Options

| Option | What it does |
| --- | --- |
| `--log <file>` | Where to write the log (default `sightline-unused.log`). |
| `--json <file>` | Also write the full result as JSON. |
| `--ignore a,b` | Skip folders or files with these names, on top of the built-in skips. |
| `--skip-exported` | Leave out exported or public items. Use it for a library whose exports are its product. |
| `--fail-on-found` | Exit with code 1 when anything is found, so CI can stop a merge. |

Skipped automatically: `node_modules`, `.git`, `dist`, `out`, `build`, `target`, `.next`, `coverage`, `vendor`, minified files, `.d.ts` files and files over 1 MB.

## The one rule

> If a name appears **anywhere else** in the folder, even once, it counts as used and is **not** reported.

"Anywhere else" includes other files, tests, strings and templates. Comments do not count. So a reported item has no caller at all, and the list is safe to review. The cost is that some dead code is missed, for example two unused functions that only call each other.

## Reading the log

```
src/engine/old-helper.ts
  line   12  function      formatLegacyDate
  line   48  constant      DEFAULT_TIMEOUT  [exported]
styles/site.css
  line  210  css-class     .promo-banner
```

* **No tag**: high confidence. Nothing in the folder mentions it.
* **`[exported]`**: medium confidence. Nothing in this folder uses it, but another project might import it. Keep it if it is public API.

## Keep something on purpose

Put `sightline-ignore-unused` in a comment on the line, or the line above:

```ts
// sightline-ignore-unused
export function calledByAPlugin() {}
```

Names that frameworks call by convention are never reported: `main`, Next.js `GET`/`POST`/`metadata`/`generateMetadata`/`revalidate`, default exports, Rust `#[test]` and attribute-marked functions, Java `@Override` and annotated methods, getters and setters, `toString` and similar.

## What it cannot see

* Names built while the program runs, such as `window["handle" + name]()` or reflection. Items used this way can be reported by mistake. Check before you delete.
* Code called from a different folder. Scan the whole repository, or use `--skip-exported`.
* Methods inside TypeScript and JavaScript classes. They are not checked, because they are often called through `this` or by a framework.
* It is not a compiler. For unused variables inside a function, use your compiler: `noUnusedLocals` in TypeScript, `cargo build` warnings in Rust, and your IDE for Java.

## Guides by language

* [TypeScript and JavaScript](typescript-javascript.md)
* [Rust](rust.md)
* [Java](java.md)
* [CSS, SCSS and Less](css.md)

