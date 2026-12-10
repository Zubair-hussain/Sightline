# Rust

Files read: `.rs`.

## What is checked

| Found | Example |
| --- | --- |
| Functions | `fn parse()`, `pub async fn load()`, `pub(crate) fn helper()` |
| Structs, enums, traits | `struct Config;`, `enum Mode {}`, `trait Store {}` |
| Type aliases | `type Result<T> = ...` |
| Constants and statics | `const LIMIT: u32 = 10;`, `static NAME: &str = "x";` |

`pub` items get medium confidence (`[exported]`) because another crate might use them.

## Run it

```bash
npx @zubair-hussain/sightline unused ./my-crate
```

For a workspace, scan the workspace root so calls across crates are seen. `target/` is skipped.

## Never reported

* `fn main`.
* Anything under `#[test]`, `#[tokio::test]` or `#[cfg(test)]`.
* Items under an attribute such as `#[tauri::command]`, `#[wasm_bindgen]`, `#[no_mangle]` or `#[get("/")]`: a framework calls them. `#[derive]`, `#[allow]`, `#[inline]`, `#[doc]`, `#[must_use]` and `#[deprecated]` do not hide an item.
* Names of trait methods the language calls for you: `fmt`, `from`, `into`, `drop`, `clone`, `eq`, `cmp`, `hash`, `next`, `deref`, `add` and similar.
* A line with `// sightline-ignore-unused` on or above it.

Lifetimes (`'a`) and character literals (`'x'`) are read correctly and never hide code after them.

## Typical result

```rust
fn used() {}
fn leftover_helper() {}   // reported: never called
pub fn old_api() {}       // reported [exported]: nothing here calls it
fn main() { used(); }
```

## Tips

* `cargo build` already warns about private dead code. This tool also covers `pub` items and checks Rust together with your TypeScript, Java and CSS in one report.
* Trait implementations are not checked by name, so a method that only exists to satisfy a trait is never reported.
