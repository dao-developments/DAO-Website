/* Called after a publish in the editor. It needs no secret, because it does nothing on request alone: it asks Sanity when the
   published content last changed, and refreshes the pages only if that is newer than what they were made from (or was only
   minutes ago). Each page is then remade on its next visit, without a new build of the site. */
import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { TAG, stamp } from '@/lib/cms';

async function run() {
  try {
    const [now, seen] = await Promise.all([stamp(true), stamp(false)]);
    const same = now.at === seen.at && now.n === seen.n;
    if (same && Date.now() - Date.parse(now.at) > 5 * 60 * 1000) return NextResponse.json({ refreshed: false });
    revalidateTag(TAG); revalidatePath('/', 'layout');
    return NextResponse.json({ refreshed: true });
  } catch { return NextResponse.json({ refreshed: false, error: 'The editor could not be reached' }, { status: 502 }); }
}
export const dynamic = 'force-dynamic';
export const GET = run;
export const POST = run;
