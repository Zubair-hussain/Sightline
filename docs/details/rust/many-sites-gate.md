# Gate several sites in Rust

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Rust 1.70 or newer. Reading JSON uses serde_json; HTTP uses ureq 2 with its json feature.

## Code: `src/main.rs`

```rust
use std::process::Command;

fn main() {
    let npx = if cfg!(windows) { "npx.cmd" } else { "npx" };
    let mut failed = 0;
    for site in ["https://example.com", "https://example.org"] {
        let status = Command::new(npx).args(["-y", "@zubair-hussain/sightline", site, "--quiet", "--fail-under", "80"]).status().expect("start npx");
        if !status.success() {
            failed = 1;
        }
    }
    std::process::exit(failed);
}
```

Run it with: `cargo run`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
