# Save an Amazon audit as JSON in Rust

Keep the result for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Rust 1.70 or newer. Reading JSON uses serde_json; HTTP uses ureq 2 with its json feature.

## Code: `src/main.rs`

```rust
use std::process::Command;

fn main() {
    let npx = if cfg!(windows) { "npx.cmd" } else { "npx" };
    let status = Command::new(npx).args(["-y", "@zubair-hussain/sightline", "amazon", "B08N5WRWNW", "--json", "amazon.json"]).status().expect("start npx");
    std::process::exit(status.code().unwrap_or(2));
}
```

Run it with: `cargo run`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
