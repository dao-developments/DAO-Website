import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* local production builds go to their own folder, so a build never breaks a running dev server (both used .next).
     Netlify (NETLIFY=true) has no dev server and its Next.js adapter expects .next. */
  distDir: process.env.NODE_ENV === 'production' && !process.env.NETLIFY ? '.next-prod' : '.next',
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560, 3200],
    qualities: [60, 65, 70, 75, 85, 90],
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },
  async redirects() {
    return [
      { source: '/', destination: '/en', permanent: false },
      // Old WordPress URLs (BUILD-PLAN phase 4): add one per page; projects map straight across.
      { source: '/portfolio/:slug', destination: '/en/work/:slug', permanent: true },
    ];
  },
};
export default nextConfig;
