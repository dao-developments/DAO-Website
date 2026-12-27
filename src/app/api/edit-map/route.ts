/* Which place in the editor each text and photo of a page comes from (src/lib/cms/editmap.ts). Signed-in editors only. */
import { NextResponse, type NextRequest } from 'next/server';
import { editing } from '@/lib/cms/access';
import { draftDocs } from '@/lib/cms';
import { editMap } from '@/lib/cms/editmap';
import { pagePath } from '@/lib/cms/marks';

export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  if (!(await editing())) return NextResponse.json({ error: 'Sign in to the editor first.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const p = req.nextUrl.searchParams.get('path') || '/en';
  return NextResponse.json(editMap(await draftDocs(), pagePath(p)), { headers: { 'Cache-Control': 'private, no-store' } });
}
