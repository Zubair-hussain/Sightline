# Fail a build on a low score in Perl

Exit with code 1 when the overall score is below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--fail-under', '80');
exit($? >> 8);
```

Run it with: `perl audit.pl`

> Exit codes: 0 passed, 1 below the threshold, 2 the audit could not run.
