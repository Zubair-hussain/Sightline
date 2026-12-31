# Check more links in Rust

Raise the number of links that are status-checked (default 150).

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Rust 1.70 or newer. Reading JSON uses serde_json; HTTP uses ureq 2 with its json feature.

## Code: `src/main.rs`

```rust
use std::process::Command;

fn main() {
    let npx = if cfg!(windows) { "npx.cmd" } else { "npx" };
    let status = Command::new(npx).args(["-y", "@zubair-hussain/sightline", "https://example.com", "--links", "500"]).status().expect("start npx");
    std::process::exit(status.code().unwrap_or(2));
}
```

Run it with: `cargo run`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
