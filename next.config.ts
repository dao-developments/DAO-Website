import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* local production builds go to their own folder, so a build never breaks a running dev server (both used .next).
     Netlify (NETLIFY=true) has no dev server and its Next.js adapter expects .next. */
  distDir: process.env.NODE_ENV === 'production' && !process.env.NETLIFY ? '.next-prod' : '.next',
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560, 3200],
    qualities: [60, 65, 70, 75, 85, 90],
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io', pathname: '/images/46ozft7i/**' }],
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },
  async redirects() {
    return [
      /* the old home page is the site's strongest URL: a permanent move to /en. The other old WordPress URLs
         (both sites) are redirected by Netlify from public/_redirects (scripts/build-redirects.mjs), in one hop. */
      { source: '/', destination: '/en', permanent: true },
    ];
  },
  /* the editor (studio/, built into public/admin by scripts/build-admin.mjs) is one page that finds its own way: every address
     under /admin that is not one of its files opens it. Netlify does the same from public/_redirects. */
  async rewrites() {
    return ['/admin', '/admin/:path*'].map(source => ({ source, destination: '/admin/index.html' }));
  },
  /* never listed by Google, never shown inside another website (Netlify: public/_headers) */
  async headers() {
    return [{ source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" }] }];
  },
};
export default nextConfig;
