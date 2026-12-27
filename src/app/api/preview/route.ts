/* Opens a page with unpublished drafts, for signed-in editors only (src/lib/cms/access.ts).
   Two doors, both with a key the editor has just written into Sanity:
   - the click-to-edit screen: ?sanity-preview-secret=…&sanity-preview-pathname=/en/… (valid one hour, made by Sanity's own tool)
   - the Preview buttons:      ?key=…&to=/en/… (valid ten minutes)
   ?off=1 goes back to the public page. */
import { draftMode } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { DATASET, PROJECT } from '@/lib/cms';
import { HOURS, PASS, makePass } from '@/lib/cms/access';

export const dynamic = 'force-dynamic';
const no = (text: string, status: number) => new NextResponse(text, { status, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' } });

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, to = (q.get('to') || q.get('sanity-preview-pathname') || '/en').split(/[?#]/)[0], path = /^\/(en|ar)(\/[\w\-/]*)?$/.test(to) ? to : '/en';
  const go = () => new NextResponse(null, { status: 307, headers: { Location: path, 'Cache-Control': 'no-store' } });
  const mode = await draftMode();
  if (q.get('off')) { mode.disable(); const r = go(); r.cookies.set(PASS, '', { path: '/', maxAge: 0 }); return r; }
  const token = process.env.SANITY_READ_TOKEN;
  if (!token) return no('Editing is not set up on this site yet (SANITY_READ_TOKEN is missing).', 503);
  const secret = q.get('sanity-preview-secret'), key = q.get('key') || '';
  if (!/^[\w-]{16,120}$/.test(secret ?? key)) return no('This link is not valid.', 401);
  const api = `https://${PROJECT}.api.sanity.io/v2025-02-19/data`, ask = async (u: string) => { const r = await fetch(api + u, { cache: 'no-store', headers: { Authorization: `Bearer ${token}` } }); return r.ok ? r.json() : null; };
  const made: string | undefined = secret
    ? (await ask(`/query/${DATASET}?perspective=raw&query=${encodeURIComponent('*[_type == "sanity.previewUrlSecret" && secret == $s][0]._updatedAt')}&$s=${encodeURIComponent(JSON.stringify(secret))}`))?.result
    : (await ask(`/doc/${DATASET}/previewkey.${key}`))?.documents?.[0]?._createdAt;
  if (!made || Date.now() - Date.parse(made) > (secret ? 60 : 10) * 60 * 1000) return no('This link has expired. Open the page from the editor again.', 401);
  mode.enable();
  const r = go(), https = (req.headers.get('x-forwarded-proto') ?? req.nextUrl.protocol).startsWith('https');
  r.cookies.set(PASS, await makePass(), { path: '/', httpOnly: true, secure: https, sameSite: https ? 'none' : 'lax', maxAge: HOURS * 3600 });
  return r;
}
