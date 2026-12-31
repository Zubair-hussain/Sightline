# Audit only: Cloudflare security in Rust

Check Content-Security-Policy, email spoofing, subdomain takeover and exposed origins.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Rust 1.70 or newer. Reading JSON uses serde_json; HTTP uses ureq 2 with its json feature.

## Code: `src/main.rs`

```rust
use std::process::Command;

fn main() {
    let npx = if cfg!(windows) { "npx.cmd" } else { "npx" };
    let status = Command::new(npx).args(["-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "security"]).status().expect("start npx");
    std::process::exit(status.code().unwrap_or(2));
}
```

Run it with: `cargo run`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
