# Check whether found keys still work in Rust

Ask each provider with one read-only request.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Rust 1.70 or newer. Reading JSON uses serde_json; HTTP uses ureq 2 with its json feature.

## Code: `src/main.rs`

```rust
use std::process::Command;

fn main() {
    let npx = if cfg!(windows) { "npx.cmd" } else { "npx" };
    let status = Command::new(npx).args(["-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--verify", "--i-own-this"]).status().expect("start npx");
    std::process::exit(status.code().unwrap_or(2));
}
```

Run it with: `cargo run`

> Only for your own site or code: this sends each found key to its provider.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
