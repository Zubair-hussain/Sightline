# Compare localhost with your public address in Rust

Check that the canonical link, og:url, sitemap and robots.txt all use the address the site will have.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Rust 1.70 or newer. Reading JSON uses serde_json; HTTP uses ureq 2 with its json feature.

## Code: `src/main.rs`

```rust
use std::process::Command;

fn main() {
    let npx = if cfg!(windows) { "npx.cmd" } else { "npx" };
    let status = Command::new(npx).args(["-y", "@zubair-hussain/sightline", "local", "localhost:3000/about", "--site", "https://example.com"]).status().expect("start npx");
    std::process::exit(status.code().unwrap_or(2));
}
```

Run it with: `cargo run`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
