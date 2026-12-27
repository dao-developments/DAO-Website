/* Photos put in through /admin (src/lib/admin/media.ts). A name never changes its content, so browsers may keep it for good. */
import { serve } from '@/lib/admin/media';

export const dynamic = 'force-dynamic';
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const f = await serve((await params).file); if (!f) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return new Response(new Uint8Array(f.data), { headers: { 'Content-Type': f.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" } });
}
