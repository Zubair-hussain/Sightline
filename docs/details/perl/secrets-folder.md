# Scan a folder for secrets in Perl

Scan local files; in a Git repository every commit is read.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

system('npx', '-y', '@zubair-hussain/sightline', 'secrets', './my-project');
exit($? >> 8);
```

Run it with: `perl audit.pl`
