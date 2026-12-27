import type { Metadata, Viewport } from 'next';
import { arabic, body, heading } from '@/fonts';

export const metadata: Metadata = { title: 'Edit the website · Dar Al Omran', robots: { index: false, follow: false }, referrer: 'same-origin' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${heading.variable} ${body.variable} ${arabic.variable}`}><body style={{ margin: 0 }}>{children}</body></html>;
}
