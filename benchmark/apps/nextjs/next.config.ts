import type { NextConfig } from 'next';

const config: NextConfig = {
  turbopack: { root: import.meta.dirname },
  redirects: async () => [
    { source: '/old-1', destination: '/old-2', permanent: true },
    { source: '/old-2', destination: '/starter', permanent: true },
  ],
};
export default config;
