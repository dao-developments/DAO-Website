import localFont from 'next/font/local';

/* next/font needs literal paths, so each weight is listed */
export const heading = localFont({
  variable: '--font-heading', display: 'swap', preload: false,
  src: [
    { path: './fonts/mont-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/mont-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/mont-600.woff2', weight: '600', style: 'normal' },
    { path: './fonts/mont-700.woff2', weight: '700', style: 'normal' },
  ],
});
export const body = localFont({
  variable: '--font-body', display: 'swap', preload: false,
  src: [
    { path: './fonts/aven-300.woff2', weight: '300', style: 'normal' },
    { path: './fonts/aven-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/aven-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/aven-800.woff2', weight: '800', style: 'normal' },
  ],
});
/* no Arial stand-in: Latin words inside Arabic text fall to system-ui, as in the prototype */
export const arabic = localFont({
  variable: '--font-arabic', display: 'swap', preload: false, adjustFontFallback: false,
  src: [
    { path: './fonts/shamel-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/shamel-700.woff2', weight: '700', style: 'normal' },
  ],
});
