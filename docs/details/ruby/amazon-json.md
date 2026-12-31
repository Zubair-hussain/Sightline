# Save an Amazon audit as JSON in Ruby

Keep the result for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
system('npx', '-y', '@zubair-hussain/sightline', 'amazon', 'B08N5WRWNW', '--json', 'amazon.json')
exit($?.exitstatus)
```

Run it with: `ruby audit.rb`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
