# Save the localhost check as JSON in Perl

The preview, every bot, every address and every check, for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'local', '3000', '--json', 'localhost.json');
exit($? >> 8);
```

Run it with: `perl audit.pl`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
