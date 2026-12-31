# Read failed checks: Cloudflare and DNS in Perl

Run only the Cloudflare and DNS audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;
use JSON::PP;

binmode STDOUT, ':encoding(UTF-8)';
system('npx', '-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'cloudflare', '--json', 'report.json');
open my $fh, '<:raw', 'report.json' or die $!;
my $report = decode_json(do { local $/; <$fh> });
print "Score $report->{score}\n";
for my $name (sort keys %{ $report->{categories} }) {
    for my $check (@{ $report->{categories}{$name}{checks} }) {
        print "$name $check->{title} - $check->{fix}\n" if $check->{status} eq 'fail';
    }
}
```

Run it with: `perl audit.pl`
