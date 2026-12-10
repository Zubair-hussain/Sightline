# CSS, SCSS and Less

Files read: `.css` `.scss` `.less`. Usage is looked up in every script, template and page in the folder: `.html` `.vue` `.svelte` `.astro` `.php` `.erb` `.hbs` `.ejs` `.twig`, plus `.ts` `.tsx` `.js` `.jsx`, and in `.json`, `.md` and `.yml` (so a class safelist counts as use).

## What is checked

| Found | Example |
| --- | --- |
| Class selectors | `.promo-banner { ... }` |
| Id selectors | `#legacy-header { ... }` |
| Keyframes | `@keyframes slide-in { ... }` with no `animation` using it |
| Custom properties | `--brand: red;` that nothing reads with `var(--brand)` |

A class counts as used if its name appears in any script or template, in `class="..."`, `className`, `classList.add('...')` or `querySelector('.x')`.

## Run it

```bash
npx @zubair-hussain/sightline unused ./my-site
```

Scan the folder that holds **both** the style sheets and the pages. Scanning only the `css` folder reports every class.

## Classes built at run time

A prefix built in code is understood, so these classes are kept:

```js
el.className = `btn-${kind}`;        // keeps .btn-primary, .btn-danger, ...
el.className = 'card-' + size;       // keeps .card-small, .card-large, ...
```

Names assembled any other way (a lookup table of strings you never write out, classes from a database) can be reported by mistake. Add a comment above the rule:

```css
/* sightline-ignore-unused */
.from-the-cms { color: red; }
```

## Never reported

* Tailwind-style escaped classes such as `.md\:flex`.
* Rules marked with `sightline-ignore-unused` on or above the selector.

## Typical result

```css
:root { --brand: red; --spare: blue; }   /* --spare reported */
.used { color: var(--brand); animation: spin 1s; }
.dead-class { color: red; }              /* reported */
@keyframes spin { to { opacity: 1; } }
@keyframes unused-spin { to { opacity: 1; } }   /* reported */
```

## Tips

* A class that appears only in another CSS rule (for example `.a .b`) is not counted as used. It has to appear in a script or a page.
* Third-party styles you do not control (a copied framework file) report many classes. Skip them with `--ignore vendor-styles`.
