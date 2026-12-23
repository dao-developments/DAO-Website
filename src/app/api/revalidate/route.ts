/* Called after a publish in the editor (a Sanity webhook, and the editor itself). It needs no secret, because it does nothing
   on request alone: it asks Sanity when the published content last changed, and refreshes the pages only if that is newer than
   what they were made from. Each page is then remade on its next visit, without a new build of the site. */
import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { DATASET, PROJECT, TAG } from '@/lib/cms';

const Q = encodeURIComponent('{"at": *[_type in ["project","award","person","post","job","book","pageCopy"]] | order(_updatedAt desc)[0]._updatedAt, "n": count(*[_type in ["project","award","person","post","job","book","pageCopy"]])}');
const stamp = async (init: RequestInit) => { const r = await fetch(`https://${PROJECT}.api.sanity.io/v2025-02-19/data/query/${DATASET}?query=${Q}`, init); if (!r.ok) throw new Error('Sanity ' + r.status); return JSON.stringify((await r.json()).result); };

async function run() {
  try {
    const [now, seen] = await Promise.all([stamp({ cache: 'no-store' }), stamp({ cache: 'force-cache', next: { tags: [TAG] } })]);
    if (now === seen) return NextResponse.json({ refreshed: false });
    revalidateTag(TAG); revalidatePath('/', 'layout');
    await stamp({ cache: 'force-cache', next: { tags: [TAG] } }).catch(() => {});
    return NextResponse.json({ refreshed: true });
  } catch { return NextResponse.json({ refreshed: false, error: 'The editor could not be reached' }, { status: 502 }); }
}
export const dynamic = 'force-dynamic';
export const GET = run;
export const POST = run;
