# Export test cases as Markdown in Perl

A test plan you can paste into an issue or wiki.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--test-cases', 'tests.md');
exit($? >> 8);
```

Run it with: `perl audit.pl`
