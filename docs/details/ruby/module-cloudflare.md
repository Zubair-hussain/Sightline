# Audit only: Cloudflare and DNS in Ruby

Check proxying, edge caching, TLS, DNSSEC, CAA, SPF and DMARC.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'cloudflare')
exit($?.exitstatus)
```

Run it with: `ruby audit.rb`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
