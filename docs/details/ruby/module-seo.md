# Audit only: SEO in Ruby

Check titles, descriptions, headings, canonical, robots.txt, sitemap and structured data.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'seo')
exit($?.exitstatus)
```

Run it with: `ruby audit.rb`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
