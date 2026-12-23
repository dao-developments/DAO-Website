/* Opens a page with unpublished drafts. The editor makes a one-time key (a private document in Sanity, valid ten minutes) and
   opens /api/preview?key=…&to=/en/…; only someone signed in to the editor can make one. ?off=1 goes back to the public page. */
import { draftMode } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { DATASET, PROJECT } from '@/lib/cms';

export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, to = q.get('to') || '/en', path = /^\/(en|ar)(\/[\w\-/]*)?$/.test(to) ? to : '/en';
  const go = () => new NextResponse(null, { status: 307, headers: { Location: path, 'Cache-Control': 'no-store' } });
  const mode = await draftMode();
  if (q.get('off')) { mode.disable(); return go(); }
  const key = q.get('key') || '', token = process.env.SANITY_READ_TOKEN;
  if (!token) return new NextResponse('Preview is not set up on this site yet (SANITY_READ_TOKEN is missing).', { status: 503 });
  if (!/^[\w-]{20,80}$/.test(key)) return new NextResponse('This preview link is not valid.', { status: 401 });
  const r = await fetch(`https://${PROJECT}.api.sanity.io/v2025-02-19/data/doc/${DATASET}/previewkey.${key}`, { cache: 'no-store', headers: { Authorization: `Bearer ${token}` } });
  const made = r.ok ? (await r.json()).documents?.[0]?._createdAt : undefined;
  if (!made || Date.now() - Date.parse(made) > 10 * 60 * 1000) return new NextResponse('This preview link has expired. Press Preview in the editor again.', { status: 401 });
  mode.enable();
  return go();
}
