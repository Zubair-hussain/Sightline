import type { NextConfig } from 'next';
import path from 'node:path';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // Scripts are not limited here because AdSense and Tag Manager load them from many hosts; /app has its own strict policy.
  { key: 'Content-Security-Policy', value: "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The commit this server was built from, so the GitOps check can compare it with main.
  env: { SIGHTLINE_COMMIT: process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || process.env.COMMIT_REF || process.env.RENDER_GIT_COMMIT || '' },
  // The Cloudflare frontend serves pre-rendered files without a Next image server.
  images: { unoptimized: process.env.SIGHTLINE_EDGE_BUILD === '1' },
  // Docker/self-hosting: a minimal server bundle. Vercel ignores this.
  output: process.env.SIGHTLINE_STANDALONE ? 'standalone' : undefined,
  // The audit engine lives in ../src/engine and is shared with the desktop app, CLI and MCP server.
  experimental: { externalDir: true },
  outputFileTracingRoot: path.join(__dirname, '..'),
  // Loaded by Node at runtime from web/node_modules (not bundled), so engine files outside this folder can use it.
  serverExternalPackages: ['cheerio', 'undici'],
  webpack(cfg) {
    // Engine files in ../src/engine resolve packages normally first, then fall back to web/node_modules
    // (a fresh checkout has no node_modules next to src/).
    cfg.resolve.modules = ['node_modules', path.join(__dirname, 'node_modules')];
    // The share-picture code in ../src/og imports its own files as .js, which here are .ts.
    cfg.resolve.extensionAlias = { ...cfg.resolve.extensionAlias, '.js': ['.js', '.ts'] };
    return cfg;
  },
  async rewrites() {
    return [{ source: '/app', destination: '/app/index.html' }];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // The browser app is a static bundle that updates with every deploy: always revalidate.
      { source: '/app/:path*', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      // Font files carry a version in their name, so browsers can keep them.
      { source: '/app/assets/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
};

export default config;
