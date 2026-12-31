# Call your own server: every server audit in Perl

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).

## Code: `audit.pl`

```perl
use strict;
use warnings;
use HTTP::Tiny;
use JSON::PP;

my $response = HTTP::Tiny->new(timeout => 90)->post('http://localhost:3000/api/audit', {
    headers => { 'content-type' => 'application/json' },
    content => '{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}',
});
die "HTTP $response->{status}\n" unless $response->{success};
my @lines = split /\n/, $response->{content};
my $last = decode_json($lines[-1]);
die "$last->{error}\n" unless $last->{type} eq 'report';
print "Score $last->{report}{score}\n";
```

Run it with: `perl audit.pl`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.
