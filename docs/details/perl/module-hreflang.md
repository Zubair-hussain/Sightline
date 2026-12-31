# Audit only: Hreflang in Perl

Check language codes, x-default, self references and return tags.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'hreflang');
exit($? >> 8);
```

Run it with: `perl audit.pl`
