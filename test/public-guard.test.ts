import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import * as http from 'node:http';
import type { AddressInfo } from 'node:net';
import { installPublicGuard, isPrivateIp, publicLookup } from '../src/engine/public-guard';
import { fetchDataUrl, fetchUrl, setNetwork, setRequestGuard } from '../src/engine/util';
import { getTlsInfo } from '../src/engine/website';

after(() => { setRequestGuard(null); setNetwork({}); });

test('every way of writing a private address is refused', () => {
  for (const ip of ['127.0.0.1', '0.0.0.0', '10.1.2.3', '100.64.0.1', '169.254.169.254', '172.31.0.1', '192.168.1.1', '198.19.0.1', '224.0.0.1', '255.255.255.255',
    '::', '::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '::ffff:a9fe:a9fe', '::7f00:1', '64:ff9b::7f00:1', '2002:7f00:1::', '2001:0:1::1', 'fc00::1', 'fd00:ec2::254', 'fe80::1', 'fec0::1', 'ff02::1', '2001:db8::1', 'not-an-ip']) {
    assert.equal(isPrivateIp(ip), true, ip);
  }
});

test('ordinary public addresses are allowed', () => {
  for (const ip of ['1.1.1.1', '8.8.8.8', '104.21.4.103', '172.32.0.1', '192.0.1.1', '2606:4700::1111', '2a00:1450:4009::200e', '2001:4860:4860::8888']) assert.equal(isPrivateIp(ip), false, ip);
});

const lookup = (host: string, all: boolean) => new Promise<Error | null>((resolve) => { publicLookup(host, { all }, (err) => resolve(err)); });

test('the socket lookup refuses a name that points at this computer', async () => {
  assert.match(String(await lookup('localhost', true)), /private or reserved/);
  assert.match(String(await lookup('localhost', false)), /private or reserved/);
});

test('with the guard on, audits cannot read a service on this computer', async () => {
  let hits = 0;
  const server = http.createServer((_q, r) => { hits++; r.end('internal'); });
  await new Promise<void>((r) => { server.listen(8080, '127.0.0.1', r); server.once('error', () => server.listen(0, '127.0.0.1', r)); });
  const { port } = server.address() as AddressInfo;
  installPublicGuard();
  try {
    for (const host of ['127.0.0.1', 'localhost', 'localhost.', '[::1]', '[::ffff:127.0.0.1]', '[::ffff:7f00:1]', '2130706433', '0x7f.1']) {
      const r = await fetchUrl(`http://${host}:${port}/`, { timeout: 3000 });
      assert.match(r.error ?? '', /^Blocked/, host);
      assert.equal(await fetchDataUrl(`http://${host}:${port}/logo.png`), null, host);
    }
    // The certificate probe opens its own socket, so it needs the same protection.
    assert.equal(await getTlsInfo('localhost'), null);
    assert.equal(hits, 0);
  } finally { server.close(); }
});
