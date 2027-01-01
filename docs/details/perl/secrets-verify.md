# Check whether found keys still work in Perl

Ask each provider with one read-only request.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'secrets', './my-project', '--verify', '--i-own-this');
exit($? >> 8);
```

Run it with: `perl audit.pl`

> Only for your own site or code: this sends each found key to its provider.
