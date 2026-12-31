# Call your own server: every server audit in Rust

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Rust 1.70 or newer. Reading JSON uses serde_json; HTTP uses ureq 2 with its json feature.

## Code: `src/main.rs`

```rust
fn main() -> Result<(), Box<dyn std::error::Error>> {
    let text = ureq::post("http://localhost:3000/api/audit")
        .set("content-type", "application/json")
        .send_string(r#"{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}"#)?
        .into_string()?;
    println!("{}", text.trim().lines().last().unwrap_or_default());
    Ok(())
}
```

Run it with: `cargo run`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
