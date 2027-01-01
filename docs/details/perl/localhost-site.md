# Compare localhost with your public address in Perl

Check that the canonical link, og:url, sitemap and robots.txt all use the address the site will have.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'local', 'localhost:3000/about', '--site', 'https://example.com');
exit($? >> 8);
```

Run it with: `perl audit.pl`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
