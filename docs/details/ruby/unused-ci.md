# Fail a build on unused code in Ruby

Exit with code 1 if anything unused is found.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
system('npx', '-y', '@zubair-hussain/sightline', 'unused', './src', '--fail-on-found')
exit($?.exitstatus)
```

Run it with: `ruby audit.rb`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
