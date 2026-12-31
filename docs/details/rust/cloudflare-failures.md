# Read failed checks: Cloudflare and DNS in Rust

Run only the Cloudflare and DNS audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Rust 1.70 or newer. Reading JSON uses serde_json; HTTP uses ureq 2 with its json feature.

## Code: `src/main.rs`

```rust
use std::process::Command;

fn main() {
    let npx = if cfg!(windows) { "npx.cmd" } else { "npx" };
    Command::new(npx).args(["-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "cloudflare", "--json", "report.json"]).status().expect("start npx");
    let text = std::fs::read_to_string("report.json").expect("read report");
    let report: serde_json::Value = serde_json::from_str(&text).expect("valid JSON");
    println!("Score {}", report["score"]);
    for (name, category) in report["categories"].as_object().expect("categories") {
        for check in category["checks"].as_array().expect("checks") {
            if check["status"] == "fail" {
                println!("{name} {} - {}", check["title"], check["fix"]);
            }
        }
    }
}
```

Run it with: `cargo run`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
