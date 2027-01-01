# Call your own server: every server audit in Ruby

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Ruby 3 or newer, standard library only.

## Code: `audit.rb`

```ruby
require 'json'
require 'net/http'

response = Net::HTTP.post(URI('http://localhost:3000/api/audit'), '{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}', 'content-type' => 'application/json')
last = JSON.parse(response.body.strip.lines.last)
puts last.dig('report', 'score') || last['error']
```

Run it with: `ruby audit.rb`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
