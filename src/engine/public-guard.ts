/**
 * Protections for running audits on a PUBLIC server (the website):
 * SSRF blocking for every outgoing request and a simple per-IP rate limit.
 */
import { lookup as dnsLookup, promises as dns, type LookupAddress } from 'node:dns';
import * as net from 'node:net';
import { setNetwork, setRequestGuard, type EngineFetch } from './util';

const RESERVED_V4 = new net.BlockList();
for (const [base, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3],
] as const) RESERVED_V4.addSubnet(base, bits, 'ipv4');

// Public IPv6 addresses all live in 2000::/3. Everything else is refused, which covers loopback, private and
// link-local ranges and every way of writing an IPv4 address inside an IPv6 one (::ffff:127.0.0.1, 64:ff9b::…).
const GLOBAL_V6 = new net.BlockList();
GLOBAL_V6.addSubnet('2000::', 3, 'ipv6');
const RESERVED_V6 = new net.BlockList();
// Special-purpose (with Teredo), documentation, and 6to4, which also carries an IPv4 address.
for (const [base, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]] as const) RESERVED_V6.addSubnet(base, bits, 'ipv6');

/** True for anything that is not an ordinary public internet address. */
export function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) return RESERVED_V4.check(ip, 'ipv4');
  if (!net.isIPv6(ip)) return true;
  return !GLOBAL_V6.check(ip, 'ipv6') || RESERVED_V6.check(ip, 'ipv6');
}

/**
 * DNS lookup for outgoing sockets. The request guard below checks a name before the request, but a hostile DNS
 * server can answer with a public address then and a private one a moment later. This checks the address the
 * socket really connects to.
 */
export const publicLookup: net.LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (err, found) => {
    const list = found as LookupAddress[] | undefined;
    if (err) return callback(err, '', 0);
    if (!list?.length || list.some((a) => isPrivateIp(a.address))) return callback(new Error('Blocked: private or reserved address'), '', 0);
    if (options.all) return callback(null, list);
    return callback(null, list[0].address, list[0].family);
  });
};

let installed = false;
/**
 * Block requests to loopback, private, link-local, metadata and reserved addresses (checked on every redirect hop).
 * `guardedFetch` must open its sockets with publicLookup; the web server passes one built on undici.
 */
export function installPublicGuard(guardedFetch?: EngineFetch): void {
  if (installed) return;
  installed = true;
  setNetwork({ fetch: guardedFetch, lookup: publicLookup });
  setRequestGuard(async (u) => {
    if (!['http:', 'https:'].includes(u.protocol)) throw new Error('only http(s) allowed');
    if (u.port && !['80', '443', '8080', '8443'].includes(u.port)) throw new Error('port not allowed');
    const host = u.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '');
    if (/^(localhost|.*\.local|.*\.internal|.*\.localhost)$/i.test(host)) throw new Error('internal hostname');
    const addrs = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((a) => a.address);
    if (!addrs.length || addrs.some(isPrivateIp)) throw new Error('private or reserved address');
  });
}

/** In-memory sliding-window limiter. On serverless hosts each instance keeps its own window. */
export function createRateLimiter(perHour: number) {
  const hits = new Map<string, number[]>();
  return (ip: string): boolean => {
    const now = Date.now();
    const list = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
    if (list.length >= perHour) { hits.set(ip, list); return false; }
    list.push(now);
    hits.set(ip, list);
    if (hits.size > 10_000) for (const [k, v] of hits) if (v.every((t) => now - t > 3_600_000)) hits.delete(k);
    return true;
  };
}

export const DOWNLOADS: Record<string, { file: string; label: string }> = {
  windows: { file: 'Sightline-Setup-x64.exe', label: 'Windows 10/11 (x64)' },
  mac: { file: 'Sightline-mac-universal.dmg', label: 'macOS 11+ (Apple Silicon & Intel)' },
  linux: { file: 'Sightline-linux-x86_64.AppImage', label: 'Linux AppImage (x64)' },
  'linux-deb': { file: 'Sightline-linux-amd64.deb', label: 'Debian / Ubuntu (.deb)' },
  'linux-rpm': { file: 'Sightline-linux-x86_64.rpm', label: 'Fedora / RHEL (.rpm)' },
};
