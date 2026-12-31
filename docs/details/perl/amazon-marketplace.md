# Audit a listing on another marketplace in Perl

Choose the Amazon site, here Germany.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'amazon', 'B08N5WRWNW', '--marketplace', 'de');
exit($? >> 8);
```

Run it with: `perl audit.pl`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.
