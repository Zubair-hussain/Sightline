# Gate several sites in Perl

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;

my $failed = 0;
for my $site ('https://example.com', 'https://example.org') {
    system('npx', '-y', '@zubair-hussain/sightline', $site, '--quiet', '--fail-under', '80');
    $failed = 1 if $? != 0;
}
exit $failed;
```

Run it with: `perl audit.pl`
