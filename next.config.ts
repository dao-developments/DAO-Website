import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

/* every old address of the website (content/old-addresses.txt), with or without a slash at its end, in one step */
const old = readFileSync(path.join(process.cwd(), 'content/old-addresses.txt'), 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#')).map(l => {
  const [from, destination] = l.trim().split(/\s+/), [, host, at] = /^(?:https:\/\/([^/]+))?(\/.*)$/.exec(from)!;
  const plain = at.replace(/\/$/, '').replace(/\/\*$/, '').replace(/[()[\]{}:?+*]/g, '\\$&');
  return { source: at === '/' ? '/' : at.endsWith('/*') ? `${plain}/:rest*{/}?` : `${plain}{/}?`, destination, statusCode: 301 as const, ...(host ? { has: [{ type: 'host' as const, value: host }] } : {}) };
});

const nextConfig: NextConfig = {
  /* on our Windows computers a production build goes to its own folder, so that it never breaks a running dev server (both used
     .next); a server has no dev server and expects .next */
  distDir: process.env.NODE_ENV === 'production' && process.platform === 'win32' ? '.next-prod' : '.next',
  /* a shared server allows only a certain number of processes: BUILD_CPUS=1 keeps the build small */
  ...(process.env.BUILD_CPUS ? { experimental: { cpus: +process.env.BUILD_CPUS } } : {}),
  /* where each page runs as a function of its own (Netlify): it brings the content along */
  outputFileTracingIncludes: { '/**': ['./content/seed.ndjson'] },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560, 3200],
    qualities: [60, 65, 70, 75, 85, 90],
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },
  /* done below, after the old addresses, so that none of them takes two steps */
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      ...old,
      /* the old home page is the site's strongest URL: a permanent move to /en */
      { source: '/', destination: '/en', permanent: true },
      { source: '/:path+/', destination: '/:path+', permanent: true },
      { source: '/:path*', has: [{ type: 'host', value: 'dao-badran.com' }], destination: 'https://www.dao-badran.com/:path*', permanent: true },
    ];
  },
  /* never listed by Google, never shown inside another website */
  async headers() {
    return [{ source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" }] }];
  },
};
export default nextConfig;
