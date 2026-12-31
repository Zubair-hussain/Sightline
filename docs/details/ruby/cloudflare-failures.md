# Read failed checks: Cloudflare and DNS in Ruby

Run only the Cloudflare and DNS audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
require 'json'

system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'cloudflare', '--json', 'report.json')
report = JSON.parse(File.read('report.json', encoding: 'utf-8'))
puts "Score #{report['score']}"
report['categories'].each do |name, category|
  category['checks'].select { |c| c['status'] == 'fail' }.each do |c|
    puts "#{name} #{c['title']} - #{c['fix']}"
  end
end
```

Run it with: `ruby audit.rb`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
