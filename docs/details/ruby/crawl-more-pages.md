# Crawl more pages in Ruby

Raise the number of pages read for site-wide SEO checks (default 15).

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--pages', '50')
exit($?.exitstatus)
```

Run it with: `ruby audit.rb`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
