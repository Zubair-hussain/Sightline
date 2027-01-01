# Audit several sites in Ruby

Loop over a list of sites and collect the exit codes.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
failed = false
['https://example.com', 'https://example.org'].each do |site|
  failed = true unless system('npx', '-y', '@zubair-hussain/sightline', site, '--quiet')
end
exit(failed ? 1 : 0)
```

Run it with: `ruby audit.rb`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
