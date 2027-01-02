# Check your site on localhost in Perl

See the link preview, what robots.txt allows each bot and which addresses are wrong, before you deploy. Works with a dev server in any language.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'local', '3000');
exit($? >> 8);
```

Run it with: `perl audit.pl`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
