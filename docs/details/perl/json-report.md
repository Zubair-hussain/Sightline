# Save a JSON report in Perl

Write the full result for your own code to read.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--json', 'report.json');
exit($? >> 8);
```

Run it with: `perl audit.pl`
