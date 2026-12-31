# Save a JSON report in Ruby

Write the full result for your own code to read.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--json', 'report.json')
exit($?.exitstatus)
```

Run it with: `ruby audit.rb`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
