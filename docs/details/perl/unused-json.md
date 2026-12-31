# Save unused code as JSON in Perl

For your own tooling.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'unused', './src', '--json', 'unused.json');
exit($? >> 8);
```

Run it with: `perl audit.pl`
