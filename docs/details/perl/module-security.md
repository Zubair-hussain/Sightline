# Audit only: Cloudflare security in Perl

Check Content-Security-Policy, email spoofing, subdomain takeover and exposed origins.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'security');
exit($? >> 8);
```

Run it with: `perl audit.pl`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.
