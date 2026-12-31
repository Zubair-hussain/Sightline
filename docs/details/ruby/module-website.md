# Audit only: Website health in Ruby

Check HTTPS, certificate, security headers, cookies, compression and caching.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'website')
exit($?.exitstatus)
```

Run it with: `ruby audit.rb`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
