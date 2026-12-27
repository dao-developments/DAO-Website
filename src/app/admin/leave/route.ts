/* Back from the preview to the page as visitors see it. */
import { draftMode } from 'next/headers';
import type { NextRequest } from 'next/server';
import { pagePath } from '@/lib/cms/marks';

export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) { (await draftMode()).disable(); return new Response(null, { status: 307, headers: { Location: pagePath(req.nextUrl.searchParams.get('to') || '/en'), 'Cache-Control': 'no-store' } }); }
