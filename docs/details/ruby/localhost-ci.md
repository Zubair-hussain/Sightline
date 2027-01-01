# Stop a deploy when a localhost check fails in Ruby

Start your site in CI, then exit with code 1 when something fails.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
system('npx', '-y', '@zubair-hussain/sightline', 'local', '3000', '--fail-on-found')
exit($?.exitstatus)
```

Run it with: `ruby audit.rb`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
